'use client';

import { type ReactNode, useId, useState } from 'react';
import { ProjectionChart } from '@/components/charts/projection-chart';
import { useTenantScope } from '@/components/shell/tenant-context';
import { DrawerRow, KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { Sparkline } from '@/components/ui/kpi-card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { Tabs, tabId, tabPanelId } from '@/components/ui/tabs';
import {
  ATTENDANCE_MONTHS,
  attendanceSeries,
  changePermille,
  formatPermille,
  formatUf,
  matriculaOf,
  PROJECTION_MONTHS,
} from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { SERIES } from '@/lib/demo-data';
import {
  COMPONENT_KEYS,
  COMPONENT_LABEL,
  DEFAULT_META,
  gapToMeta,
  HORIZON_MONTHS,
  INITIAL_SCENARIOS,
  projectScope,
  reliquidacionAbierta,
  type Scenario,
  type ScopeProjection,
} from '@/lib/proyeccion';
import { scopedColegios } from '@/lib/tenant';

const TABS = [
  ['resumen', 'Resumen'],
  ['supuestos', 'Supuestos'],
  ['escenarios', 'Escenarios'],
  ['colegios', 'Análisis por colegio'],
  ['impacto', 'Impacto financiero'],
] as const;

type TabId = (typeof TABS)[number][0];

/** The chart's floor, tenths of a percent: attendance lives in a narrow band. */
const FLOOR = 850;
/** Half-width of the shaded band around the projection, tenths of a point. */
const BAND = 6;
/** Scenarios that ship with the workspace and cannot be removed. */
const PROTECTED = new Set(INITIAL_SCENARIOS.map((s) => s.id));

const pct = (v: number) => `${formatPermille(v)}%`;
const uf = (duf: number) => `${formatUf(duf)} UF`;
const ufSigned = (duf: number) => `${formatUf(duf, { sign: true })} UF`;
/** Change in tenths of a percent → "+2,1%". */
const change = (before: number, after: number) => {
  const c = changePermille(before, after);
  return `${c >= 0 ? '+' : '−'}${formatPermille(Math.abs(c))}%`;
};

/** Parses a user-typed decimal ("91,4" or "91.4") or returns null. */
function parseDecimal(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(value) ? value : null;
}

/**
 * The projection workspace: assumptions and scenarios that move the inputs of a
 * deterministic what-if over the demo cartera — never the official formulas.
 *
 * Everything shown here is an ESTIMATE and says so: the engine that would turn
 * these inputs into a conciliable amount does not exist yet (CLAUDE.md §6.3),
 * so `lib/proyeccion.ts` scales July's financing by matrícula and attendance.
 */
export function ProyeccionScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const baseId = useId();

  const [tab, setTab] = useState<TabId>('resumen');
  const [scenarios, setScenarios] = useState<readonly Scenario[]>(INITIAL_SCENARIOS);
  const [activeId, setActiveId] = useState('base');
  const [includeReliq, setIncludeReliq] = useState(true);
  const [meta, setMeta] = useState(DEFAULT_META);

  const active = scenarios.find((s) => s.id === activeId) ?? INITIAL_SCENARIOS[0];
  const base = scenarios.find((s) => s.id === 'base') ?? INITIAL_SCENARIOS[0];
  if (!active || !base) return null;

  const results = new Map(scenarios.map((s) => [s.id, projectScope(colegios, s, includeReliq)]));
  const current = results.get(active.id) ?? projectScope(colegios, active, includeReliq);
  const baseResult = results.get('base') ?? projectScope(colegios, base, includeReliq);

  const addScenario = (from: Scenario, name: string) => {
    const id = `${from.id}-${Date.now().toString(36)}`;
    setScenarios((list) => [...list, { ...from, id, name, kind: 'saved' }]);
    setActiveId(id);
  };
  const updateActive = (patch: Partial<Pick<Scenario, 'matVar' | 'asistDelta'>>) =>
    setScenarios((list) => list.map((s) => (s.id === active.id ? { ...s, ...patch } : s)));

  return (
    <>
      <p className="mb-[18px] rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3 text-[14px] leading-relaxed text-text-muted">
        <span className="font-medium text-text-strong">Estimación, no un cálculo oficial.</span>{' '}
        Escala el financiamiento de julio según la matrícula y la asistencia que supongas; no puede
        confundirse con un monto conciliable ni toca las fórmulas oficiales. Montos en UF, 12 meses
        de agosto 2026 a julio 2027, sin estacionalidad.
      </p>

      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Secciones de Proyección"
          idBase={baseId}
          tabs={TABS}
          value={tab}
          onChange={setTab}
        />
        <p className="text-[14px] text-text-muted">
          Escenario activo: <span className="font-semibold text-text-strong">{active.name}</span>
        </p>
      </div>

      <div
        role="tabpanel"
        id={tabPanelId(baseId, tab)}
        aria-labelledby={tabId(baseId, tab)}
        className="flex flex-col gap-[18px]"
      >
        {tab === 'resumen' && (
          <ResumenTab
            active={active}
            current={current}
            meta={meta}
            colegios={colegios}
            includeReliq={includeReliq}
          />
        )}
        {tab === 'supuestos' && (
          <SupuestosTab
            key={active.id}
            active={active}
            baseAsistencia={baseResult.asistencia}
            current={current}
            matricula={matriculaOf(colegios)}
            includeReliq={includeReliq}
            reliqAmount={reliquidacionAbierta(colegios)}
            onIncludeReliq={setIncludeReliq}
            onChange={updateActive}
            onDuplicate={() => addScenario(active, `${active.name} (copia)`)}
          />
        )}
        {tab === 'escenarios' && (
          <EscenariosTab
            scenarios={scenarios}
            results={results}
            activeId={active.id}
            onActivate={setActiveId}
            onEdit={(id) => {
              setActiveId(id);
              setTab('supuestos');
            }}
            onDuplicate={(s) => addScenario(s, `${s.name} (copia)`)}
            onNew={() => addScenario(active, `Escenario ${scenarios.length + 1}`)}
            onRemove={(id) => {
              setScenarios((list) => list.filter((s) => s.id !== id));
              if (id === active.id) setActiveId('base');
            }}
          />
        )}
        {tab === 'colegios' && (
          <ColegiosTab current={current} baseResult={baseResult} meta={meta} onMeta={setMeta} />
        )}
        {tab === 'impacto' && (
          <ImpactoTab
            active={active}
            current={current}
            scenarios={scenarios}
            results={results}
            meta={meta}
            includeReliq={includeReliq}
            colegios={colegios}
          />
        )}
      </div>
    </>
  );
}

/** Colegios whose projected attendance is under the goal, with what reaching it is worth. */
function belowMeta(current: ScopeProjection, meta: number) {
  return current.colegios
    .filter((p) => p.asistencia < meta)
    .map((p) => ({ projection: p, gap: gapToMeta(p.colegio, current.scenario, meta) }));
}

function ResumenTab({
  active,
  current,
  meta,
  colegios,
  includeReliq,
}: {
  active: Scenario;
  current: ScopeProjection;
  meta: number;
  colegios: Parameters<typeof attendanceSeries>[0];
  includeReliq: boolean;
}) {
  const history = attendanceSeries(colegios);
  const july = history[history.length - 1] ?? 0;
  const close = current.asistencia;
  const shift = (values: readonly number[]) => values.map((v) => Math.max(v - FLOOR, 0));
  const ramp = PROJECTION_MONTHS.map((_, i) =>
    Math.round(july + ((close - july) * (i + 1)) / PROJECTION_MONTHS.length),
  );
  const withJoin = [july, ...ramp];
  const attention = belowMeta(current, meta);

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: current.matricula.toLocaleString('es-CL'),
            label: 'Matrícula proyectada',
            note: 'Julio 2027',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: pct(current.asistencia),
            label: 'Asistencia proyectada',
            note: 'Cierre 2026',
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: pct(current.promedio),
            label: 'Promedio aplicable proy.',
            note: 'Ventana de 3 meses',
            tone: 'neutral',
            accent: SERIES.ok,
          },
          {
            value: uf(current.total),
            label: 'Financiamiento proyectado',
            note: includeReliq ? '12 meses, con reliquidación' : '12 meses',
            tone: 'neutral',
            accent: SERIES.pie,
          },
          {
            value: `Escenario ${active.name}`,
            label: 'Estado de la proyección',
            note: 'Activo',
            tone: 'ok',
            accent: SERIES.ok,
          },
        ]}
      />

      <Panel
        title="Evolución del financiamiento proyectado (12 meses)"
        subtitle="UF por mes, agosto 2026 a julio 2027"
      >
        <Sparkline values={current.monthly.map((m) => m / 10)} color={SERIES.verify} />
        <ol className="mt-2 flex justify-between font-data text-[12px] text-text-faint">
          {HORIZON_MONTHS.map((month) => (
            <li key={month}>{month}</li>
          ))}
        </ol>
      </Panel>

      <Panel
        title="Asistencia Real: histórico y proyección"
        subtitle="Marzo a julio medido · agosto a diciembre proyectado · eje desde 85%"
      >
        <ProjectionChart
          historicLabels={[...ATTENDANCE_MONTHS]}
          projectedLabels={[...PROJECTION_MONTHS]}
          historic={shift(history)}
          base={shift(withJoin)}
          low={shift(withJoin.map((v, i) => (i === 0 ? v : v - BAND)))}
          bandHigh={shift(withJoin.map((v, i) => (i === 0 ? v : v + BAND)))}
          bandLow={shift(withJoin.map((v, i) => (i === 0 ? v : v - BAND)))}
          caption={`Asistencia Real de marzo a julio de 2026 y proyección a diciembre en el escenario ${active.name}: de ${pct(july)} a ${pct(close)}.`}
        />
      </Panel>

      <Panel title="Atención requerida">
        {attention.length === 0 ? (
          <p className="text-[14px] text-text-muted">
            Ningún colegio proyecta bajo la meta de asistencia de {pct(meta)}.
          </p>
        ) : (
          <ul className="flex flex-col">
            {attention.map(({ projection, gap }) => (
              <li
                key={projection.colegio.rbd}
                className="flex items-start gap-3 border-b border-border py-3 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-2 shrink-0 rounded-full bg-state-warning"
                />
                <div>
                  <p className="text-[15px] font-semibold text-text-strong">
                    {projection.colegio.nombre} proyecta bajo la meta de asistencia
                  </p>
                  <p className="mt-0.5 text-[13px] text-text-muted">
                    {pct(projection.asistencia)} proyectado vs. meta {pct(meta)} · Impacto estimado:{' '}
                    {ufSigned(-gap)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function Labeled({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string | undefined;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-text-muted">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-[12.5px] text-text-muted">{hint}</p>}
    </div>
  );
}

function SupuestosTab({
  active,
  baseAsistencia,
  current,
  matricula,
  includeReliq,
  reliqAmount,
  onIncludeReliq,
  onChange,
  onDuplicate,
}: {
  active: Scenario;
  baseAsistencia: number;
  current: ScopeProjection;
  matricula: number;
  includeReliq: boolean;
  reliqAmount: number;
  onIncludeReliq: (on: boolean) => void;
  onChange: (patch: Partial<Pick<Scenario, 'matVar' | 'asistDelta'>>) => void;
  onDuplicate: () => void;
}) {
  const locked = active.kind === 'base';
  // Typed text is kept as typed until it parses, so "9" on the way to "93,1"
  // is not snapped to a number the user did not write.
  const [asistText, setAsistText] = useState(formatPermille(current.asistencia).replace('.', ','));
  const [matText, setMatText] = useState((active.matVar / 100).toFixed(2).replace('.', ','));
  const asistOk = parseDecimal(asistText);
  const matOk = parseDecimal(matText);
  const asistInvalid = asistOk === null || asistOk < 50 || asistOk > 100;
  const matInvalid = matOk === null || matOk < -5 || matOk > 5;

  return (
    <Panel title="¿Con qué variables está calculando Verify?">
      <div className="grid gap-4 sm:grid-cols-2">
        <Labeled label="Matrícula proyectada inicial" hint="Dato de la cartera, julio 2026">
          {(id) => <TextInput id={id} value={matricula.toLocaleString('es-CL')} readOnly />}
        </Labeled>
        <Labeled
          label="Variación mensual esperada (%)"
          hint={matInvalid ? 'Escribe un valor entre −5 y 5.' : undefined}
        >
          {(id) => (
            <TextInput
              id={id}
              inputMode="decimal"
              value={matText}
              disabled={locked}
              aria-invalid={matInvalid}
              onChange={(event) => {
                setMatText(event.target.value);
                const v = parseDecimal(event.target.value);
                if (v !== null && v >= -5 && v <= 5) onChange({ matVar: Math.round(v * 100) });
              }}
            />
          )}
        </Labeled>
        <Labeled
          label="Asistencia esperada al cierre (%)"
          hint={asistInvalid ? 'Escribe un valor entre 50 y 100.' : undefined}
        >
          {(id) => (
            <TextInput
              id={id}
              inputMode="decimal"
              value={asistText}
              disabled={locked}
              aria-invalid={asistInvalid}
              onChange={(event) => {
                setAsistText(event.target.value);
                const v = parseDecimal(event.target.value);
                if (v !== null && v >= 50 && v <= 100)
                  onChange({ asistDelta: Math.round(v * 10) - baseAsistencia });
              }}
            />
          )}
        </Labeled>
        <Labeled label="Período">
          {(id) => <TextInput id={id} value="Agosto 2026 → Julio 2027" readOnly />}
        </Labeled>
      </div>

      <div className="mt-5 flex flex-col gap-1 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-4 py-1.5">
          <span className="text-[14px] text-text">
            Incluir reliquidaciones
            <span className="block text-[12.5px] text-text-muted">
              Suma la reliquidación de junio pendiente ({ufSigned(reliqAmount)})
            </span>
          </span>
          <ToggleControlled
            label="Incluir reliquidaciones"
            on={includeReliq}
            onChange={onIncludeReliq}
          />
        </div>
      </div>

      {locked ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3">
          <p className="min-w-0 flex-1 text-[14px] text-text-muted">
            El escenario Base refleja la cartera y no se edita. Duplícalo para probar otros
            supuestos.
          </p>
          <Button variant="primary" onClick={onDuplicate}>
            Duplicar y editar
          </Button>
        </div>
      ) : (
        <p className="mt-4 text-[13px] text-text-muted">
          Los cambios se aplican de inmediato a este escenario: no hay nada que recalcular a mano.
        </p>
      )}
    </Panel>
  );
}

/** `Toggle` keeps its own state; this one is driven by the screen, which owns the setting. */
function ToggleControlled({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-2.5">
      <span className="sr-only">{label}</span>
      <input
        type="checkbox"
        checked={on}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'flex h-5 w-9 items-center rounded-capsule border p-0.5 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-border-focus',
          on ? 'justify-end border-brand bg-brand' : 'justify-start border-border bg-surface-hover',
        )}
      >
        <span className="size-3.5 rounded-full bg-white shadow-sm" />
      </span>
    </label>
  );
}

function EscenariosTab({
  scenarios,
  results,
  activeId,
  onActivate,
  onEdit,
  onDuplicate,
  onNew,
  onRemove,
}: {
  scenarios: readonly Scenario[];
  results: ReadonlyMap<string, ScopeProjection>;
  activeId: string;
  onActivate: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (scenario: Scenario) => void;
  onNew: () => void;
  onRemove: (id: string) => void;
}) {
  const base = results.get('base');
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-[18px] font-medium text-text-strong">Escenarios</h2>
        <Button variant="primary" onClick={onNew}>
          + Nuevo escenario
        </Button>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {scenarios.map((s) => {
          const r = results.get(s.id);
          if (!r) return null;
          const isActive = s.id === activeId;
          return (
            <div
              key={s.id}
              className={cn(
                'rounded-panel border bg-surface p-[18px]',
                isActive ? 'border-brand' : 'border-border',
              )}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-semibold text-text-strong">{s.name}</h3>
                <span
                  className={cn(
                    'rounded-capsule px-2.5 py-0.5 font-data text-[11.5px] font-semibold tracking-[0.08em]',
                    isActive ? 'bg-brand-wash text-brand-ink' : 'bg-surface-hover text-text-muted',
                  )}
                >
                  {isActive ? 'ACTUAL' : 'GUARDADO'}
                </span>
              </div>
              <DrawerRow label="Matrícula final" value={r.matricula.toLocaleString('es-CL')} />
              <DrawerRow label="Asistencia esperada" value={pct(r.asistencia)} />
              <DrawerRow label="Promedio aplicable" value={pct(r.promedio)} />
              <DrawerRow label="Financiamiento" value={uf(r.total)} />
              {base && s.id !== 'base' && (
                <DrawerRow
                  label="Diferencia vs. base"
                  value={ufSigned(r.total - base.total)}
                  {...(r.total >= base.total ? { tone: 'ok' as const } : {})}
                />
              )}
              <div className="mt-3 flex gap-1.5">
                {isActive ? (
                  <Button
                    className="flex-1 justify-center px-3 py-1.5 text-[13px]"
                    onClick={() => onEdit(s.id)}
                  >
                    Editar
                  </Button>
                ) : (
                  <Button
                    className="flex-1 justify-center px-3 py-1.5 text-[13px]"
                    onClick={() => onActivate(s.id)}
                  >
                    Definir actual
                  </Button>
                )}
                <Button
                  className="flex-1 justify-center px-3 py-1.5 text-[13px]"
                  onClick={() => onDuplicate(s)}
                >
                  Duplicar
                </Button>
                {!PROTECTED.has(s.id) && (
                  <Button
                    variant="danger"
                    className="justify-center px-3 py-1.5 text-[13px]"
                    onClick={() => onRemove(s.id)}
                    aria-label={`Eliminar ${s.name}`}
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Panel title="Comparador de escenarios">
        <Table caption="Matrícula, asistencia y financiamiento proyectados por escenario, con la diferencia de cada uno contra Base.">
          <thead>
            <tr>
              <Th>Variable</Th>
              {scenarios.map((s) => (
                <Th key={s.id} numeric>
                  {s.name}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Tr>
              <Td className="text-text-strong">Matrícula</Td>
              {scenarios.map((s) => (
                <Td key={s.id} numeric>
                  {(results.get(s.id)?.matricula ?? 0).toLocaleString('es-CL')}
                </Td>
              ))}
            </Tr>
            <Tr>
              <Td className="text-text-strong">Asistencia</Td>
              {scenarios.map((s) => (
                <Td key={s.id} numeric>
                  {pct(results.get(s.id)?.asistencia ?? 0)}
                </Td>
              ))}
            </Tr>
            <Tr>
              <Td className="font-semibold text-text-strong">Financiamiento</Td>
              {scenarios.map((s) => (
                <Td key={s.id} numeric className="font-semibold text-text-strong">
                  {uf(results.get(s.id)?.total ?? 0)}
                </Td>
              ))}
            </Tr>
            <Tr>
              <Td className="text-text-strong">Dif. vs. base</Td>
              {scenarios.map((s) => {
                const diff = (results.get(s.id)?.total ?? 0) - (base?.total ?? 0);
                return (
                  <Td
                    key={s.id}
                    numeric
                    className={cn(
                      s.id === 'base' && 'text-text-muted',
                      s.id !== 'base' && (diff >= 0 ? 'text-state-ok-ink' : 'text-state-error-ink'),
                    )}
                  >
                    {s.id === 'base' ? '—' : ufSigned(diff)}
                  </Td>
                );
              })}
            </Tr>
          </tbody>
        </Table>
      </Panel>
    </>
  );
}

function ColegiosTab({
  current,
  baseResult,
  meta,
  onMeta,
}: {
  current: ScopeProjection;
  baseResult: ScopeProjection;
  meta: number;
  onMeta: (meta: number) => void;
}) {
  const metaId = useId();
  const [text, setText] = useState(formatPermille(meta).replace('.', ','));
  const metaInvalid = (() => {
    const v = parseDecimal(text);
    return v === null || v < 50 || v > 100;
  })();
  const below = current.colegios.filter((p) => p.asistencia < meta).length;

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: String(current.colegios.length),
            label: 'N° colegios',
            note: 'En el alcance',
            tone: 'neutral',
            accent: SERIES.verify,
          },
          {
            value: current.matricula.toLocaleString('es-CL'),
            label: 'Matrícula proyectada',
            note: 'Julio 2027',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: pct(current.asistencia),
            label: 'Asistencia esperada',
            note: 'Cierre 2026',
            tone: 'brand',
            accent: SERIES.ok,
          },
          {
            value: pct(current.promedio),
            label: 'Promedio aplicable',
            note: 'Ventana de 3 meses',
            tone: 'neutral',
            accent: SERIES.pie,
          },
          {
            value: uf(current.total),
            label: 'Financiamiento proyectado',
            note: '12 meses',
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: String(below),
            label: 'Colegios bajo meta',
            note: `Meta ${pct(meta)}`,
            tone: below ? 'error' : 'ok',
            accent: below ? SERIES.error : SERIES.ok,
          },
        ]}
      />

      <Panel
        title="Análisis por colegio"
        action={
          <div className="flex items-center gap-2">
            <label htmlFor={metaId} className="text-[13px] font-medium text-text-muted">
              Meta de asistencia (%)
            </label>
            <TextInput
              id={metaId}
              inputMode="decimal"
              value={text}
              aria-invalid={metaInvalid}
              onChange={(event) => {
                setText(event.target.value);
                const v = parseDecimal(event.target.value);
                if (v !== null && v >= 50 && v <= 100) onMeta(Math.round(v * 10));
              }}
              className="w-[88px]"
            />
          </div>
        }
      >
        <Table caption="Proyección por colegio: matrícula, asistencia, promedio y financiamiento, con la variación contra el escenario Base y el estado frente a la meta.">
          <thead>
            <tr>
              <Th>Colegio</Th>
              <Th numeric>Matrícula</Th>
              <Th numeric>Asistencia</Th>
              <Th numeric>Promedio</Th>
              <Th numeric>Financiamiento</Th>
              <Th numeric>Var. vs base</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {current.colegios.map((p) => {
              const under = p.asistencia < meta;
              const baseTotal =
                baseResult.colegios.find((b) => b.colegio.rbd === p.colegio.rbd)?.total ?? 0;
              return (
                <Tr key={p.colegio.rbd}>
                  <Td className="whitespace-nowrap">
                    <span className="font-medium text-text-strong">{p.colegio.nombre}</span>
                    <span className="block text-[12.5px] text-text-muted">RBD {p.colegio.rbd}</span>
                  </Td>
                  <Td numeric>{p.matricula.toLocaleString('es-CL')}</Td>
                  <Td numeric className={under ? 'text-state-error-ink' : undefined}>
                    {pct(p.asistencia)}
                  </Td>
                  <Td numeric>{pct(p.promedio)}</Td>
                  <Td numeric className="font-semibold text-text-strong">
                    {uf(p.total)}
                  </Td>
                  <Td numeric className="text-text-muted">
                    {change(baseTotal, p.total)}
                  </Td>
                  <Td>
                    <span
                      className={cn(
                        'inline-block rounded-[6px] px-2 py-0.5 text-[12px] font-semibold',
                        under
                          ? 'bg-state-error-wash text-state-error-ink'
                          : 'bg-state-ok-wash text-state-ok-ink',
                      )}
                    >
                      {under ? 'Bajo meta' : 'En meta'}
                    </span>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
        <p className="mt-3 text-[13px] text-text-muted">
          Cada colegio parte de su propia proyección al cierre; el escenario le suma o le resta el
          mismo desplazamiento.
        </p>
      </Panel>
    </>
  );
}

function ImpactoTab({
  active,
  current,
  scenarios,
  results,
  meta,
  includeReliq,
  colegios,
}: {
  active: Scenario;
  current: ScopeProjection;
  scenarios: readonly Scenario[];
  results: ReadonlyMap<string, ScopeProjection>;
  meta: number;
  includeReliq: boolean;
  colegios: Parameters<typeof reliquidacionAbierta>[0];
}) {
  const conservador = scenarios.find((s) => s.id === 'conservador');
  const objetivo = scenarios.find((s) => s.id === 'objetivo');
  const vsConservador = conservador
    ? current.total - (results.get(conservador.id)?.total ?? 0)
    : null;
  const vsObjetivo = objetivo ? current.total - (results.get(objetivo.id)?.total ?? 0) : null;
  const sinReliq = current.total - current.reliquidacion;
  const attention = belowMeta(current, meta);
  const reliq = reliquidacionAbierta(colegios);
  const topColegio = [...current.colegios]
    .filter((p) => p.asistencia >= meta)
    .sort((a, b) => b.asistencia - a.asistencia)[0];
  const objetivoGain =
    objetivo && objetivo.id !== active.id
      ? (results.get(objetivo.id)?.total ?? 0) - current.total
      : 0;

  const risks = [
    ...attention.map(({ projection, gap }) => ({
      tone: 'error' as const,
      text: `${projection.colegio.nombre} bajo meta — riesgo de ${ufSigned(-gap)} en 12 meses`,
    })),
    ...(reliq !== 0
      ? [
          {
            tone: 'warning' as const,
            text: `Reliquidación de junio pendiente de confirmar (${ufSigned(reliq)})${includeReliq ? '' : ' — excluida de la proyección'}`,
          },
        ]
      : []),
  ];
  const opportunities = [
    ...(objetivo && objetivoGain > 0
      ? [
          `Escenario ${objetivo.name} suma ${ufSigned(objetivoGain)} si se sostiene ${pct(results.get(objetivo.id)?.asistencia ?? 0)} de asistencia`,
        ]
      : []),
    ...(topColegio
      ? [`${topColegio.colegio.nombre} proyecta sobre meta — replicar prácticas`]
      : []),
  ];

  const maxComponent = Math.max(...COMPONENT_KEYS.map((k) => current.byComponent[k]), 1);

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: uf(current.total),
            label: 'Financiamiento total proyectado',
            note: `Escenario ${active.name}`,
            tone: 'neutral',
            accent: SERIES.verify,
          },
          {
            value: vsConservador === null ? '—' : ufSigned(vsConservador),
            label: 'Var. vs conservador',
            note: conservador ? 'Escenario guardado' : 'Sin escenario Conservador',
            tone: vsConservador === null ? 'neutral' : vsConservador >= 0 ? 'ok' : 'error',
            accent: SERIES.ok,
          },
          {
            value: vsObjetivo === null ? '—' : ufSigned(vsObjetivo),
            label: 'Var. vs objetivo',
            note: objetivo ? 'Escenario guardado' : 'Sin escenario Objetivo',
            tone: vsObjetivo === null ? 'neutral' : vsObjetivo >= 0 ? 'ok' : 'error',
            accent: SERIES.error,
          },
          {
            value: uf(Math.round(sinReliq / HORIZON_MONTHS.length)),
            label: 'Subvención mensual promedio',
            note: 'Sin reliquidación',
            tone: 'neutral',
            accent: SERIES.pie,
          },
          {
            value: String(risks.length),
            label: 'Riesgos identificados',
            note: risks.length ? 'Ver detalle abajo' : 'Sin riesgos',
            tone: risks.length ? 'warning' : 'ok',
            accent: SERIES.warning,
          },
        ]}
      />

      <Panel title="Impacto por tipo de financiamiento" subtitle="UF proyectadas en 12 meses">
        <ul className="flex flex-col gap-2.5">
          {COMPONENT_KEYS.filter((key) => current.byComponent[key] !== 0).map((key) => (
            <li key={key} className="grid grid-cols-[140px_1fr_auto] items-center gap-3">
              <span className="text-[14px] text-text">{COMPONENT_LABEL[key]}</span>
              <span aria-hidden="true" className="h-2.5 rounded-capsule bg-surface-hover">
                <span
                  className="block h-full rounded-capsule bg-brand"
                  style={{
                    width: `${Math.max((current.byComponent[key] / maxComponent) * 100, 2)}%`,
                  }}
                />
              </span>
              <span className="font-data text-[13px] text-text-strong tabular-nums">
                {uf(current.byComponent[key])}
              </span>
            </li>
          ))}
        </ul>
        {current.reliquidacion !== 0 && (
          <p className="mt-3 text-[13px] text-text-muted">
            Más {ufSigned(current.reliquidacion)} de la reliquidación de junio, que no pertenece a
            ningún tipo de financiamiento en particular.
          </p>
        )}
      </Panel>

      <div className="grid gap-[18px] md:grid-cols-2">
        <Panel title="Riesgos financieros">
          {risks.length === 0 ? (
            <p className="text-[14px] text-text-muted">
              Sin riesgos identificados en este escenario.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {risks.map((risk) => (
                <li key={risk.text} className="flex items-start gap-2.5 text-[14px] text-text">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      risk.tone === 'error' ? 'bg-state-error' : 'bg-state-warning',
                    )}
                  />
                  {risk.text}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Oportunidades financieras">
          {opportunities.length === 0 ? (
            <p className="text-[14px] text-text-muted">
              Sin oportunidades identificadas en este escenario.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {opportunities.map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-[14px] text-text">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-state-ok"
                  />
                  {text}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
