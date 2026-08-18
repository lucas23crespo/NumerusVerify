/**
 * Fixture data for the Promedios screen.
 *
 * Transcribed from `numerus-verify-portal-promedios (1).html`. Nothing here is
 * computed — the averaging window is exactly the kind of configuration that
 * regla inviolable #3 requires to be versioned and frozen into the snapshot,
 * and that versioning does not exist yet. See `docs/30-decisiones-pendientes.md`.
 */

import { SERIES } from './demo-data';

/** The five steps from raw asistencia to the average that gets applied. */
export const PROMEDIO_CHAIN = [
  { step: '1', label: 'Asistencia', value: '93,4%', detail: 'Julio 2026' },
  { step: '2', label: 'Días trabajados', value: '21', detail: 'Del mes' },
  { step: '3', label: 'Matrícula', value: '1.842', detail: 'Total sostenedor' },
  { step: '4', label: 'Promedio calculado', value: '92,8%', detail: 'Mayo + Junio + Julio' },
  { step: '5', label: 'Promedio aplicable', value: '92,8%', detail: 'Usado en agosto' },
] as const;

export const PROMEDIO_KPIS = [
  {
    value: '92,8%',
    label: 'Promedio aplicable actual',
    note: 'Definitivo',
    tone: 'brand',
    accent: SERIES.verify,
  },
  {
    value: '1',
    label: 'Reliquidación pendiente',
    note: 'Junio 2026',
    tone: 'warning',
    accent: SERIES.warning,
  },
  {
    value: '3',
    label: 'Meses considerados',
    note: 'May · Jun · Jul',
    tone: 'neutral',
    accent: SERIES.mineduc,
  },
  {
    value: '$23,6M',
    label: 'Impacto en financiamiento',
    note: 'Por punto de promedio',
    tone: 'neutral',
    accent: SERIES.sep,
  },
] as const;

/**
 * `state` distinguishes an average that is settled from one that will be
 * recalculated. Never collapse the two: a provisional figure presented as final
 * is how a sostenedor budgets against money that is going to move.
 */
export type PayMonthRow = {
  readonly month: string;
  readonly baseMonths: string;
  readonly average: string;
  readonly state: 'final' | 'pending';
  readonly stateLabel: string;
};

export const PAY_MONTHS: readonly PayMonthRow[] = [
  {
    month: 'Mayo 2026',
    baseMonths: 'Marzo, Abril',
    average: '91,2%',
    state: 'final',
    stateLabel: 'DEFINITIVO',
  },
  {
    month: 'Junio 2026',
    baseMonths: 'Marzo, Abril, Mayo',
    average: '91,8% → 92,1%',
    state: 'pending',
    stateLabel: 'RELIQUIDACIÓN PENDIENTE',
  },
  {
    month: 'Julio 2026',
    baseMonths: 'Abril, Mayo, Junio',
    average: '92,4%',
    state: 'final',
    stateLabel: 'DEFINITIVO',
  },
  {
    month: 'Agosto 2026',
    baseMonths: 'Mayo, Junio, Julio',
    average: '92,8%',
    state: 'final',
    stateLabel: 'DEFINITIVO',
  },
];
