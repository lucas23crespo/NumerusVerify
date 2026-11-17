'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { useTenantScope } from '@/components/shell/tenant-context';
import { DrawerRow } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { Select, TextInput } from '@/components/ui/form';
import { CheckIcon, WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { Tabs, tabId, tabPanelId } from '@/components/ui/tabs';
import {
  ATTENDANCE_GAP_ALERT,
  type AttendanceSource,
  type Colegio,
  pendingCursos,
} from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { SESSION_USER } from '@/lib/session';
import { scopedColegios } from '@/lib/tenant';
import { ResumenPanels, type Row, SourceTables } from './source-tables';

const TABS = [
  ['resumen', 'Resumen'],
  ['datos', 'Datos de asistencia'],
  ['config', 'Configuración'],
] as const;

type TabId = (typeof TABS)[number][0];

/**
 * Asistencia, in the three tabs of the approved mockup: Resumen (is the period
 * healthy?), Datos de asistencia (the courses, plus loading new data) and
 * Configuración (the rules the period runs under).
 *
 * The period state and every figure are derived from the courses of the demo
 * cartera for the colegio chosen in the rail — the same Σ/Σ as the Home.
 */
export function AsistenciaScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const rows: Row[] = colegios.flatMap((col) => col.cursos.map((cur) => ({ col, cur })));
  const pending = pendingCursos(colegios);
  const [tab, setTab] = useState<TabId>('resumen');
  const [cargaOpen, setCargaOpen] = useState(false);
  const baseId = useId();
  const incomplete = pending.length > 0;

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Secciones de Asistencia"
          idBase={baseId}
          tabs={TABS}
          value={tab}
          onChange={setTab}
        />
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'rounded-capsule px-2.5 py-1 font-data text-[12px] font-semibold tracking-[0.08em]',
              incomplete
                ? 'bg-state-warning-wash text-state-warning-ink'
                : 'bg-state-ok-wash text-state-ok-ink',
            )}
          >
            {incomplete ? 'INCOMPLETO' : 'COMPLETO'}
          </span>
          <Button
            variant="primary"
            onClick={() => {
              setTab('datos');
              setCargaOpen(true);
            }}
          >
            + Cargar asistencia
          </Button>
        </div>
      </div>

      <div
        role="tabpanel"
        id={tabPanelId(baseId, tab)}
        aria-labelledby={tabId(baseId, tab)}
        className="flex flex-col gap-[18px]"
      >
        {tab === 'resumen' && <ResumenPanels onOpenData={() => setTab('datos')} />}
        {tab === 'datos' && (
          <div>
            {cargaOpen && <CargaPanel colegios={colegios} onClose={() => setCargaOpen(false)} />}
            <SourceTables rows={rows} pending={pending} />
          </div>
        )}
        {tab === 'config' && <ConfigTab colegios={colegios} />}
      </div>
    </>
  );
}

const SOURCES = [
  ['excel', 'Excel / CSV (.xlsx, .csv)'],
  ['elev', 'ELEV Educación (sincronización)'],
  ['manual', 'Carga manual'],
  ['api', 'API'],
] as const;

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * The "Cargar asistencia" panel. It receives a file and checks what the browser
 * can check (type, size); the row-by-row validation and the recalculation need
 * the engine, which does not exist yet — so, unlike the mockup, it does NOT show
 * made-up counts of validated rows. It says what actually happened.
 */
function CargaPanel({ colegios, onClose }: { colegios: readonly Colegio[]; onClose: () => void }) {
  const sourceId = useId();
  const colegioId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<(typeof SOURCES)[number][0]>('excel');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [received, setReceived] = useState<File | null>(null);
  const isFile = source === 'excel';

  const pick = (next: File | undefined) => {
    setReceived(null);
    if (!next) return;
    if (!/\.(xlsx|csv)$/i.test(next.name)) {
      setFile(null);
      setError('Formato no admitido: usa .xlsx o .csv.');
      return;
    }
    if (next.size > MAX_BYTES) {
      setFile(null);
      setError('El archivo supera el máximo de 10 MB.');
      return;
    }
    setError(null);
    setFile(next);
  };

  return (
    <Panel
      title="Cargar asistencia"
      subtitle="Sube un archivo o conecta una fuente — el estado de la carga aparece de inmediato, en el mismo lugar."
      className="mb-[18px]"
      action={
        <Button variant="subtle" onClick={onClose} aria-label="Cerrar panel de carga">
          ✕
        </Button>
      }
    >
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={sourceId}
            className="mb-1.5 block text-[13px] font-medium text-text-muted"
          >
            Fuente
          </label>
          <Select
            id={sourceId}
            value={source}
            onChange={(event) => {
              setSource(event.target.value as typeof source);
              setReceived(null);
            }}
          >
            {SOURCES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label
            htmlFor={colegioId}
            className="mb-1.5 block text-[13px] font-medium text-text-muted"
          >
            Colegio / curso
          </label>
          <Select id={colegioId} defaultValue="todos">
            <option value="todos">
              {colegios.length === 1 ? 'Todos los cursos' : 'Todos los establecimientos'}
            </option>
            {colegios.map((col) => (
              <option key={col.rbd} value={col.rbd}>
                {col.nombre}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isFile ? (
        <>
          <section
            aria-label="Zona de carga de archivo"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              pick(event.dataTransfer.files[0]);
            }}
            className="mt-3.5 rounded-[14px] border-[1.5px] border-dashed border-border-strong bg-surface-sunk p-6 text-center"
          >
            <p className="text-[15px] text-text">
              Arrastra el archivo aquí o{' '}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="cursor-pointer font-medium text-brand-ink underline"
              >
                selecciónalo
              </button>
            </p>
            <p className="mt-1 text-[13px] text-text-muted">.xlsx, .csv — máx. 10 MB</p>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.csv"
              className="sr-only"
              tabIndex={-1}
              aria-label="Archivo de asistencia"
              onChange={(event) => pick(event.target.files?.[0])}
            />
            {file && (
              <p className="mt-3 flex items-center justify-center gap-2 text-[14px] font-medium text-text-strong">
                <CheckIcon
                  width="13"
                  height="13"
                  aria-hidden="true"
                  className="text-state-ok-ink"
                />
                {file.name} ·{' '}
                {(file.size / 1024).toLocaleString('es-CL', { maximumFractionDigits: 0 })} KB
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="mt-3 flex items-center justify-center gap-2 text-[14px] text-state-error-ink"
              >
                <WarningIcon width="14" height="14" aria-hidden="true" />
                {error}
              </p>
            )}
          </section>
          <Button
            variant="primary"
            disabled={!file}
            onClick={() => setReceived(file)}
            className="mt-3.5 w-full justify-center"
          >
            Procesar carga
          </Button>
        </>
      ) : (
        <p className="mt-3.5 rounded-[14px] border border-border bg-surface-sunk p-3.5 text-[14px] leading-relaxed text-text-muted">
          {source === 'manual'
            ? 'La carga manual se hace curso por curso desde la tabla de datos: abre la fila y corrige el valor.'
            : 'Esta fuente la ejecuta la integración, no se sube desde aquí. Su estado se administra en Configuración → Integraciones.'}
        </p>
      )}

      {received && (
        <p
          role="status"
          className="mt-4 rounded-[14px] border border-state-ok/40 bg-state-ok-wash p-3.5 text-[14px] leading-relaxed text-text"
        >
          <span className="font-semibold text-state-ok-ink">
            Archivo recibido — {received.name}.
          </span>{' '}
          La validación fila a fila y el recálculo del período se activan cuando el motor esté
          conectado; hasta entonces el dato de julio no cambia.
        </p>
      )}
    </Panel>
  );
}

const SOURCE_NAME: Record<AttendanceSource, string> = {
  ELEV: 'ELEV Educación',
  EXCEL: 'Carga Excel',
  MANUAL: 'Carga manual',
  API: 'API',
};

/** Thresholds, tenths of a point or plain values — shown, not editable (see note). */
function ConfigTab({ colegios }: { colegios: readonly Colegio[] }) {
  const user = SESSION_USER.portal;
  const bySource = new Map<AttendanceSource, number>();
  for (const col of colegios) bySource.set(col.fuente, (bySource.get(col.fuente) ?? 0) + 1);

  return (
    <>
      <p className="rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3 text-[14px] leading-relaxed text-text-muted">
        Parámetros de demostración. Las reglas y umbrales reales se versionan con su fecha de
        vigencia y quedan congelados en cada cálculo, por eso aquí solo se muestran.
      </p>

      <div className="grid gap-[18px] xl:grid-cols-2">
        <Panel title="Reglas del período">
          <DrawerRow label="Día de cierre mensual" value="Día 5 del mes siguiente" />
          <DrawerRow label="Recordatorio automático" value="Activado — 3 días antes" tone="ok" />
          <DrawerRow label="Bloqueo tras cierre" value="Sí, requiere reapertura manual" />
        </Panel>

        <Panel title="Fuentes de datos conectadas">
          {[...bySource].map(([source, count]) => (
            <DrawerRow
              key={source}
              label={SOURCE_NAME[source]}
              value={`${count} ${count === 1 ? 'colegio' : 'colegios'}`}
            />
          ))}
          <DrawerRow label="SIGE / MINEDUC" value="Contraparte — no se edita" />
          <Link
            href="/configuracion/integraciones"
            className="mt-3 inline-block text-[14px] font-medium text-brand-ink underline"
          >
            Gestionar integraciones →
          </Link>
        </Panel>

        <Panel title="Umbrales de validación automática">
          <Threshold
            label="Diferencia Real vs SIGE que dispara alerta"
            value={`${Math.floor(ATTENDANCE_GAP_ALERT / 10)},${ATTENDANCE_GAP_ALERT % 10} pp`}
          />
          <Threshold label="Asistencia máxima permitida por fila" value="100%" />
          <Threshold label="Días sin datos antes de alerta crítica" value="3 días" />
        </Panel>

        <Panel title="Notificaciones">
          {(
            [
              ['Alertar cuando un colegio quede con datos incompletos', true],
              ['Alertar ante diferencia Real vs SIGE sobre el umbral', true],
              ['Enviar resumen semanal por correo', false],
            ] as const
          ).map(([label, on]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-[14px] text-text">{label}</span>
              <Toggle label={label} defaultOn={on} />
            </div>
          ))}
        </Panel>
      </div>

      <Panel title="Usuarios con permiso de edición de asistencia">
        <Table caption="Usuarios del sostenedor que pueden editar la asistencia.">
          <thead>
            <tr>
              <Th>Usuario</Th>
              <Th>Rol</Th>
              <Th>Alcance</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            <Tr>
              <Td className="font-semibold text-text-strong">{user.name}</Td>
              <Td>{user.role}</Td>
              <Td>Todos los colegios</Td>
              <Td>
                <span className="inline-block rounded-[6px] bg-state-ok-wash px-2 py-0.5 text-[12px] font-semibold text-state-ok-ink">
                  Activo
                </span>
              </Td>
            </Tr>
          </tbody>
        </Table>
        <p className="mt-3 text-[13px] text-text-muted">
          El alta de usuarios y sus permisos se gestiona en{' '}
          <Link href="/configuracion/usuarios" className="font-medium text-brand-ink underline">
            Configuración → Usuarios
          </Link>
          .
        </p>
      </Panel>
    </>
  );
}

function Threshold({ label, value }: { label: string; value: string }) {
  const id = useId();
  return (
    <div className="grid grid-cols-[1fr_110px] items-center gap-3 py-2">
      <label htmlFor={id} className="text-[14px] text-text">
        {label}
      </label>
      <TextInput id={id} value={value} readOnly />
    </div>
  );
}
