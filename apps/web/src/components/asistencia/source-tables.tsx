'use client';

import { useId, useState } from 'react';
import { useTenantScope } from '@/components/shell/tenant-context';
import { CompareThree, DrawerRow, KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  type AttendanceSource,
  attendancePermille,
  type Colegio,
  type Curso,
  DIAS_JULIO,
  formatPermille,
  matriculaOf,
  pendingCursos,
} from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { SERIES } from '@/lib/demo-data';
import { scopedColegios } from '@/lib/tenant';

const SOURCE_CHIP: Record<AttendanceSource | 'SIGE', string> = {
  ELEV: 'bg-brand-wash text-brand-ink',
  EXCEL: 'bg-state-ok-wash text-state-ok-ink',
  MANUAL: 'bg-state-warning-wash text-state-warning-ink',
  API: 'bg-state-pending-wash text-state-pending-ink',
  SIGE: 'bg-surface-hover text-text-muted',
};

function SourceChip({ source }: { source: AttendanceSource | 'SIGE' }) {
  return (
    <span
      className={cn(
        'inline-block rounded-[6px] px-2 py-0.5 text-[12px] font-semibold',
        SOURCE_CHIP[source],
      )}
    >
      {source}
    </span>
  );
}

function StateChip({ ok }: { ok: boolean }) {
  return (
    <span
      className={cn(
        'inline-block rounded-[6px] px-2 py-0.5 text-[12px] font-semibold',
        ok ? 'bg-state-ok-wash text-state-ok-ink' : 'bg-state-warning-wash text-state-warning-ink',
      )}
    >
      {ok ? 'Validado' : 'Incompleto'}
    </span>
  );
}

type Row = { col: Colegio; cur: Curso };

/** Tenths of a percent for one course, or null while the reading is missing. */
function pct(cur: Curso, source: 'real' | 'sige'): number | null {
  const value = cur[source];
  return value === null ? null : Math.round((value * 1000) / (cur.matricula * cur.dias));
}

const show = (value: number | null) => (value === null ? 'Pendiente' : `${formatPermille(value)}%`);

/**
 * Asistencia for the selected scope: the KPIs, Real against SIGE, and the two
 * course tables. Everything is derived from the courses of the demo cartera,
 * so the Home's "Asistencia Real 91,0 %" and this screen's are the same Σ/Σ.
 */
export function AsistenciaScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const rows: Row[] = colegios.flatMap((col) => col.cursos.map((cur) => ({ col, cur })));
  const pending = pendingCursos(colegios);
  const openColegios = new Set(pending.map((p) => p.col.rbd));
  const real = attendancePermille(colegios, 'real');
  const sige = attendancePermille(colegios, 'sige');
  const gap = real - sige;

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: `${formatPermille(real)}%`,
            label: 'Asistencia Real',
            note: `SIGE ${formatPermille(sige)}% · fuente separada`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: matriculaOf(colegios).toLocaleString('es-CL'),
            label: 'Matrícula total',
            note: `${colegios.length} ${colegios.length === 1 ? 'colegio' : 'colegios'}`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: String(DIAS_JULIO),
            label: 'Días trabajados',
            note: 'Julio 2026',
            tone: 'neutral',
            accent: SERIES.gratuidad,
          },
          {
            value: `${rows.length - pending.length} / ${rows.length}`,
            label: 'Cursos con lectura',
            note: 'Registros del período',
            tone: 'neutral',
            accent: SERIES.ficom,
          },
          {
            value: String(openColegios.size),
            label: 'Colegios sin cerrar',
            note: openColegios.size ? `${pending.length} cursos sin lectura` : 'Período completo',
            tone: openColegios.size ? 'warning' : 'ok',
            accent: SERIES.warning,
          },
        ]}
      />

      <Panel
        title="Asistencia Real vs. SIGE"
        subtitle="Verify calcula con Asistencia Real y compara contra SIGE para detectar diferencias."
        className="mb-[18px]"
      >
        <CompareThree
          verify={`${formatPermille(real)}%`}
          mineduc={`${formatPermille(sige)}%`}
          diff={`${gap >= 0 ? '+' : '−'}${formatPermille(Math.abs(gap))} pp`}
          diffTone={Math.abs(gap) >= 15 ? 'warning' : 'ok'}
          labels={['Asistencia Real (usada por Verify)', 'Asistencia SIGE', 'Diferencia']}
        />
      </Panel>

      <SourceTables rows={rows} pending={pending} />
    </>
  );
}

/**
 * The Real / SIGE switch and the two tables under it — a radio group, since
 * these are mutually exclusive views of the same courses. Real and SIGE are
 * never merged into one column (CEO review).
 */
function SourceTables({ rows, pending }: { rows: Row[]; pending: Row[] }) {
  const name = useId();
  const [source, setSource] = useState<'real' | 'sige'>('real');
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? rows.filter(({ col, cur }) =>
        `${col.nombre} ${col.rbd} ${cur.curso}`.toLowerCase().includes(needle),
      )
    : rows;
  const keyOf = ({ col, cur }: Row) => `${col.rbd}-${cur.curso}`;
  const selected = rows.find((row) => keyOf(row) === selectedKey) ?? rows[0];

  return (
    <>
      <fieldset className="mb-4 flex gap-1 border-b border-border">
        <legend className="sr-only">Fuente de asistencia</legend>
        {(
          [
            ['real', 'Asistencia Real'],
            ['sige', 'Asistencia SIGE'],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={cn(
              '-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-[15px] font-medium transition-colors',
              source === value
                ? 'border-b-brand text-text-strong'
                : 'border-b-transparent text-text-muted hover:text-text',
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={source === value}
              onChange={() => setSource(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="grid items-start gap-[18px] xl:grid-cols-[1fr_340px]">
        <Panel className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <TextInput
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Buscar colegio, RBD o curso"
              placeholder="Buscar colegio, RBD o curso…"
              className="max-w-[260px]"
            />
            {source === 'sige' && (
              <p className="text-[13px] text-text-muted">
                Fuente única: SIGE (MINEDUC) — sin edición manual
              </p>
            )}
          </div>

          <Table
            caption={
              source === 'real'
                ? 'Asistencia Real por curso, con su fuente y estado de validación.'
                : 'Asistencia informada por SIGE por curso.'
            }
          >
            <thead>
              <tr>
                <Th>Colegio</Th>
                <Th>Curso</Th>
                <Th numeric>Matrícula</Th>
                <Th numeric>Días</Th>
                <Th numeric>Asistencias</Th>
                <Th numeric>{source === 'real' ? '% Real' : '% SIGE'}</Th>
                {source === 'real' ? <Th>Fuente</Th> : <Th numeric>Dif. vs Real</Th>}
                {source === 'real' && <Th>Estado</Th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const { col, cur } = row;
                const value = cur[source];
                const p = pct(cur, source);
                const realP = pct(cur, 'real');
                const isSelected = selected && keyOf(selected) === keyOf(row);
                return (
                  <Tr key={keyOf(row)}>
                    <Td className="whitespace-nowrap">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedKey(keyOf(row))}
                        className={cn(
                          'cursor-pointer text-left font-medium',
                          isSelected ? 'text-brand-ink' : 'text-text-strong',
                        )}
                      >
                        {col.nombre}
                        <span className="block text-[12.5px] font-normal text-text-muted">
                          RBD {col.rbd}
                        </span>
                      </button>
                    </Td>
                    <Td className="whitespace-nowrap">{cur.curso}</Td>
                    <Td numeric>{cur.matricula}</Td>
                    <Td numeric>{cur.dias}</Td>
                    <Td numeric>{value === null ? '—' : value.toLocaleString('es-CL')}</Td>
                    <Td
                      numeric
                      className={
                        p === null
                          ? 'text-state-warning-ink'
                          : source === 'real'
                            ? 'font-semibold text-brand-ink'
                            : undefined
                      }
                    >
                      {show(p)}
                    </Td>
                    {source === 'real' ? (
                      <Td>
                        <SourceChip source={col.fuente} />
                      </Td>
                    ) : (
                      <Td numeric className="text-text-muted">
                        {p === null || realP === null
                          ? '—'
                          : `${p - realP >= 0 ? '+' : '−'}${formatPermille(Math.abs(p - realP))} pp`}
                      </Td>
                    )}
                    {source === 'real' && (
                      <Td>
                        <StateChip ok={cur.real !== null} />
                      </Td>
                    )}
                  </Tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-text-muted">
                    Sin cursos para “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          <p className="mt-4 border-t border-border pt-3 text-[13px] text-text-muted">
            {visible.length} de {rows.length} cursos · julio 2026
          </p>

          {pending.length > 0 && (
            <p className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-state-warning/40 bg-state-warning-wash p-3.5 text-[14px] text-text">
              <WarningIcon
                width="16"
                height="16"
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-state-warning-ink"
              />
              {pending.length} {pending.length === 1 ? 'curso sin lectura' : 'cursos sin lectura'} —
              no se puede cerrar julio hasta completar{' '}
              {[...new Set(pending.map((p) => p.col.nombre))].join(', ')}.
            </p>
          )}

          {source === 'sige' && (
            <p className="mt-4 rounded-[14px] border border-border bg-surface-sunk p-3.5 text-[14px] leading-relaxed text-text-muted">
              SIGE se sincroniza desde MINEDUC — no admite carga manual ni edición. Las diferencias
              con Asistencia Real suelen deberse a rezago de actualización o registros aún no
              reflejados en SIGE.
            </p>
          )}
        </Panel>

        {selected && <CursoDrawer row={selected} />}
      </div>
    </>
  );
}

function CursoDrawer({ row }: { row: Row }) {
  const { col, cur } = row;
  const p = pct(cur, 'real');
  return (
    <Panel
      title={`${col.nombre} — ${cur.curso}`}
      className="xl:sticky xl:top-6"
      tag={<SourceChip source={col.fuente} />}
    >
      <p className="mb-3 text-[13px] text-text-muted">RBD {col.rbd} · julio 2026</p>
      <DrawerRow label="Matrícula" value={String(cur.matricula)} />
      <DrawerRow label="Días trabajados" value={String(cur.dias)} />
      <DrawerRow
        label="Asistencias Real"
        value={cur.real === null ? 'Pendiente' : cur.real.toLocaleString('es-CL')}
      />
      <DrawerRow
        label="Asistencias SIGE"
        value={cur.sige === null ? 'Pendiente' : cur.sige.toLocaleString('es-CL')}
      />

      {/* The percentage is derived, never typed. Saying so on the surface is the
          point: every financing figure rests on it. */}
      <div className="my-4 rounded-[14px] bg-[image:var(--fill-brand-soft)] p-3.5 text-center text-white">
        <p className="text-[12px] font-semibold tracking-[1.2px] uppercase opacity-90">
          % Real calculado
        </p>
        <p className="mt-1 text-[26px] font-medium tabular-nums">{show(p)}</p>
        <p className="mt-1 text-[13px] opacity-85">
          {cur.real === null
            ? 'Sin lectura: el curso bloquea el cierre del período'
            : `${cur.real.toLocaleString('es-CL')} ÷ (${cur.matricula} × ${cur.dias}) — no editable manualmente`}
        </p>
      </div>
      <p className="rounded-[14px] bg-[image:var(--fill-alert-soft)] p-3 text-[13px] leading-relaxed font-medium text-white">
        Corregir este dato deja rastro (quién y cuándo) y recalcula el promedio y el financiamiento
        asociados.
      </p>
    </Panel>
  );
}
