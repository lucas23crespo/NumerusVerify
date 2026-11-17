/**
 * The projection workspace: a deterministic what-if over the demo cartera.
 *
 * WHAT THIS IS NOT. It is not the official calculation and must never be taken
 * for a conciliable amount (docs/11-inventario-funcional.md §3). The engine and
 * the legal formula catalogue do not exist yet (CLAUDE.md §6.3, D-05), so the
 * workspace does the one honest thing available: it scales what July's
 * financing already is — a number the whole app agrees on — in proportion to
 * the two inputs the user can change, matrícula and attendance.
 *
 *   monthly financing = July financing of the colegio
 *                       × (matrícula of the month ÷ matrícula of July)
 *                       × (applicable average of the month ÷ applicable average of July)
 *
 * The applicable average is the same 3-month window the Promedios screen shows.
 * Nothing here is random and nothing is typed: change an input and the same
 * inputs always give the same result.
 *
 * Units, as everywhere in the cartera: money in dUF (tenths of a UF),
 * attendance in tenths of a percent (931 = 93,1 %).
 */

import {
  attendanceSeries,
  type Colegio,
  type Components,
  ficomNeto,
  matriculaOf,
  sepTotal,
} from './cartera';
import { RELIQUIDACIONES } from './home-fixtures';

/** The 12 months the workspace projects, August 2026 → July 2027. */
export const HORIZON_MONTHS = [
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
] as const;

/** Months of the averaging window. Same demo parameter as the Promedios screen. */
const WINDOW = 3;

/** Months between July's reading and the year-close attendance (Aug → Dec). */
const RAMP = 5;

export type Scenario = {
  readonly id: string;
  readonly name: string;
  /** `base` is the scenario the cartera itself implies; it cannot be removed. */
  readonly kind: 'base' | 'saved';
  /** Monthly matrícula change, hundredths of a percent (30 = +0,30 %). */
  readonly matVar: number;
  /** Attendance at year close relative to each colegio's own projection, tenths of a point. */
  readonly asistDelta: number;
};

export const INITIAL_SCENARIOS: readonly Scenario[] = [
  { id: 'base', name: 'Base', kind: 'base', matVar: 30, asistDelta: 0 },
  { id: 'conservador', name: 'Conservador', kind: 'saved', matVar: -20, asistDelta: -26 },
  { id: 'objetivo', name: 'Objetivo', kind: 'saved', matVar: 50, asistDelta: 19 },
];

/** Default attendance goal of the "Análisis por colegio" tab, tenths of a percent. */
export const DEFAULT_META = 920;

export const COMPONENT_KEYS = [
  'base',
  'sep',
  'pie',
  'carreraDocente',
  'gratuidad',
  'ficom',
] as const;
export type ProjectedComponent = (typeof COMPONENT_KEYS)[number];

export const COMPONENT_LABEL: Record<ProjectedComponent, string> = {
  base: 'Subvención Base',
  sep: 'SEP',
  pie: 'PIE',
  carreraDocente: 'Carrera Docente',
  gratuidad: 'Gratuidad',
  ficom: 'FICOM',
};

/** July amount of one component for one colegio, dUF. */
function julioComponent(x: Components, key: ProjectedComponent): number {
  switch (key) {
    case 'base':
      return x.base;
    case 'sep':
      return sepTotal(x);
    case 'pie':
      return x.pie;
    case 'carreraDocente':
      return x.carreraDocente;
    case 'gratuidad':
      return x.gratuidad;
    case 'ficom':
      return ficomNeto(x);
  }
}

const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export type ColegioProjection = {
  readonly colegio: Colegio;
  /** Matrícula at the end of the horizon. */
  readonly matricula: number;
  /** Attendance expected at year close, tenths of a percent. */
  readonly asistencia: number;
  /** Mean applicable average over the horizon, tenths of a percent. */
  readonly promedio: number;
  /** Projected financing per month and component, dUF: `[component][month]`. */
  readonly amounts: Readonly<Record<ProjectedComponent, readonly number[]>>;
  /** Σ of every component over the horizon, dUF. */
  readonly total: number;
};

/**
 * One colegio under one scenario. `target` overrides the scenario's attendance,
 * which is how "what would reaching the goal be worth?" is asked.
 */
export function projectColegio(
  col: Colegio,
  scenario: Pick<Scenario, 'matVar' | 'asistDelta'>,
  target?: number,
): ColegioProjection {
  const history = attendanceSeries([col]); // Mar … Jul, tenths of a percent
  const july = history[history.length - 1] ?? col.asistenciaReal;
  const close = clamp(target ?? col.proyeccionCierre + scenario.asistDelta, 0, 1000);

  // Real attendance month by month: measured to July, a straight ramp to the
  // year-close figure by December, then flat.
  const path = [
    ...history,
    ...HORIZON_MONTHS.map((_, i) => (i < RAMP ? july + ((close - july) * (i + 1)) / RAMP : close)),
  ];
  const julyIndex = history.length - 1;
  const windowAt = (index: number) => mean(path.slice(Math.max(0, index - WINDOW), index));

  // July's own applicable average is the calibration point: with no change in
  // the inputs, every month reproduces July's financing.
  const calibration = windowAt(julyIndex);
  const m0 = matriculaOf([col]);
  const growth = 1 + scenario.matVar / 10_000;

  const applicable = HORIZON_MONTHS.map((_, i) => windowAt(julyIndex + 1 + i));
  const factors = applicable.map((avg, i) => (growth ** (i + 1) * avg) / calibration);

  const amounts = Object.fromEntries(
    COMPONENT_KEYS.map((key) => [
      key,
      factors.map((factor) => Math.round(julioComponent(col.julio, key) * factor)),
    ]),
  ) as Record<ProjectedComponent, number[]>;

  const total = COMPONENT_KEYS.reduce(
    (sum, key) => sum + amounts[key].reduce((a, b) => a + b, 0),
    0,
  );

  return {
    colegio: col,
    matricula: Math.round(m0 * growth ** HORIZON_MONTHS.length),
    asistencia: Math.round(close),
    promedio: Math.round(mean(applicable)),
    amounts,
    total,
  };
}

export type ScopeProjection = {
  readonly scenario: Pick<Scenario, 'matVar' | 'asistDelta'>;
  readonly colegios: readonly ColegioProjection[];
  /** Matrícula at the end of the horizon. */
  readonly matricula: number;
  /** Matrícula-weighted attendance at year close, tenths of a percent. */
  readonly asistencia: number;
  /** Matrícula-weighted applicable average, tenths of a percent. */
  readonly promedio: number;
  /** Financing per month, dUF. */
  readonly monthly: readonly number[];
  /** Financing per component over the horizon, dUF. */
  readonly byComponent: Readonly<Record<ProjectedComponent, number>>;
  /** What the open June reliquidación moves for this scope, dUF; 0 when excluded. */
  readonly reliquidacion: number;
  /** Σ monthly + reliquidación, dUF. */
  readonly total: number;
};

/** The open June reliquidación, for the colegios of the scope, dUF. */
export function reliquidacionAbierta(colegios: readonly Colegio[]): number {
  const junio = RELIQUIDACIONES.find((r) => r.mes === 'Junio');
  return colegios.reduce((sum, col) => sum + (junio?.montos[col.rbd] ?? 0), 0);
}

export function projectScope(
  colegios: readonly Colegio[],
  scenario: Pick<Scenario, 'matVar' | 'asistDelta'>,
  includeReliquidaciones: boolean,
): ScopeProjection {
  const projected = colegios.map((col) => projectColegio(col, scenario));
  const weight = (pick: (p: ColegioProjection) => number) => {
    const den = projected.reduce((sum, p) => sum + matriculaOf([p.colegio]), 0);
    const num = projected.reduce((sum, p) => sum + pick(p) * matriculaOf([p.colegio]), 0);
    return den ? Math.round(num / den) : 0;
  };

  const monthly = HORIZON_MONTHS.map((_, i) =>
    projected.reduce(
      (sum, p) => sum + COMPONENT_KEYS.reduce((s, key) => s + (p.amounts[key][i] ?? 0), 0),
      0,
    ),
  );
  const byComponent = Object.fromEntries(
    COMPONENT_KEYS.map((key) => [
      key,
      projected.reduce((sum, p) => sum + p.amounts[key].reduce((a, b) => a + b, 0), 0),
    ]),
  ) as Record<ProjectedComponent, number>;
  const reliquidacion = includeReliquidaciones ? reliquidacionAbierta(colegios) : 0;

  return {
    scenario,
    colegios: projected,
    matricula: projected.reduce((sum, p) => sum + p.matricula, 0),
    asistencia: weight((p) => p.asistencia),
    promedio: weight((p) => p.promedio),
    monthly,
    byComponent,
    reliquidacion,
    total: monthly.reduce((a, b) => a + b, 0) + reliquidacion,
  };
}

/**
 * What a colegio below the goal would gain by reaching it, dUF — the "impacto
 * estimado" of the attention list. Zero when it is already at or above it.
 */
export function gapToMeta(
  col: Colegio,
  scenario: Pick<Scenario, 'matVar' | 'asistDelta'>,
  meta: number,
): number {
  const current = projectColegio(col, scenario);
  if (current.asistencia >= meta) return 0;
  return projectColegio(col, scenario, meta).total - current.total;
}
