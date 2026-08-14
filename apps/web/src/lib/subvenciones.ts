/**
 * Fixture data for the per-subvención detail screens (SEP, PIE, …).
 *
 * Transcribed from `numerus-verify-portal-financiamiento-{sep,pie}.html`. Like
 * `demo-data.ts`, NOTHING here is computed: no subsidy formula is implemented
 * anywhere in this app, because the official USE / SEP / PIE / FICOM catalogue
 * does not exist yet. Every figure is what the mockup drew.
 *
 * Kept separate from `demo-data.ts` because these screens share one shape —
 * they are the same page with different rows — and that shape is worth naming.
 */

import { SERIES } from './demo-data';

/**
 * The pill row across the top of every subvención screen.
 *
 * `href` is null for the ones the mockups route back to Mi Financiamiento
 * rather than to a screen of their own. Rendering them as plain text instead of
 * dead links is the honest option: a pill that looks clickable and goes nowhere
 * teaches people to distrust the whole row.
 */
export const SUBVENCION_TABS = [
  { label: 'Base', href: null },
  { label: 'SEP', href: '/sep' },
  { label: 'PIE', href: '/pie' },
  { label: 'Carrera Docente', href: null },
  { label: 'SNED', href: null },
  { label: 'FICOM / Gratuidad', href: '/ficom' },
  { label: 'Mantenimiento', href: null },
  { label: 'Otros', href: null },
] as const;

export type KpiStripEntry = {
  readonly value: string;
  readonly label: string;
  readonly note: string;
  /** Tints the value and the note. `neutral` leaves them in the body colour. */
  readonly tone: 'neutral' | 'ok' | 'warning' | 'error' | 'brand';
  readonly accent: string;
};

export type CompositionRow = {
  readonly component: string;
  readonly cells: readonly string[];
  readonly note?: string;
  /** Highlights the row, for the component with a condition attached to it. */
  readonly flagged?: boolean;
};

export type SchoolRow = {
  readonly colegio: string;
  readonly cells: readonly (string | { readonly badge: string; readonly tone: string })[];
  readonly total: string;
  readonly flagged?: boolean;
};

export type SubvencionScreen = {
  readonly slug: string;
  readonly code: string;
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly kpis: readonly KpiStripEntry[];
  readonly composition: {
    readonly headers: readonly string[];
    readonly rows: readonly CompositionRow[];
    readonly note: {
      readonly tone: 'info' | 'warning';
      readonly lead?: string;
      readonly text: string;
    };
  };
  readonly bySchool: {
    readonly headers: readonly string[];
    readonly rows: readonly SchoolRow[];
    readonly note: {
      readonly tone: 'info' | 'warning';
      readonly lead?: string;
      readonly text: string;
    };
  };
  /** Six monthly totals, in millions of pesos, for the evolution sparkline. */
  readonly evolution: readonly number[];
  readonly compare: {
    readonly verify: string;
    readonly mineduc: string;
    readonly diff: string;
    readonly diffTone: 'ok' | 'error';
    readonly conclusion: string;
  };
  readonly origin: string;
  readonly config: readonly {
    readonly label: string;
    readonly value: string;
    readonly tone?: 'ok';
  }[];
};

const MONTHS = ['Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'] as const;
export const EVOLUTION_MONTHS = MONTHS;

export const SEP_SCREEN: SubvencionScreen = {
  slug: 'sep',
  code: 'SEP',
  badge: '3 componentes',
  title: 'SEP',
  subtitle: 'Subvención Escolar Preferencial — Prioritarios, Preferentes y Concentración.',
  kpis: [
    {
      value: '$237,2M',
      label: 'Total SEP',
      note: '+0,8% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '$168,4M',
      label: 'Prioritarios',
      note: '71,0% del total SEP',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '$42,1M',
      label: 'Preferentes',
      note: 'Solo colegios en Gratuidad',
      tone: 'warning',
      accent: SERIES.warning,
    },
    {
      value: '$26,7M',
      label: 'Concentración',
      note: 'Tramo 45-60%',
      tone: 'neutral',
      accent: SERIES.ficom,
    },
    {
      value: '$0',
      label: 'Diferencia vs MINEDUC',
      note: 'Sin discrepancia',
      tone: 'ok',
      accent: SERIES.ok,
    },
  ],
  composition: {
    headers: ['Componente', 'Monto', 'Participación', 'Condición de elegibilidad'],
    rows: [
      {
        component: 'Alumnos Prioritarios',
        cells: ['$168,4M', '71,0%'],
        note: 'Convenio SEP — aplica siempre',
      },
      {
        component: 'Alumnos Preferentes',
        cells: ['$42,1M', '17,8%'],
        note: 'Convenio SEP + Gratuidad',
        flagged: true,
      },
      {
        component: 'Concentración de Prioritarios',
        cells: ['$26,7M', '11,2%'],
        note: '% prioritarios sobre asistencia total',
      },
    ],
    note: {
      tone: 'info',
      text: 'Este monto se obtiene aplicando el factor SEP por nivel y tramo sobre la asistencia de alumnos prioritarios, según las condiciones vigentes del año escolar 2026.',
    },
  },
  bySchool: {
    headers: ['Colegio', 'Régimen', 'Prioritarios', 'Preferentes', 'Concentración', 'Total'],
    rows: [
      {
        colegio: 'Colegio San José',
        cells: [
          { badge: 'FICOM', tone: 'ficom' },
          '$52,1M',
          { badge: 'NO ELEGIBLE', tone: 'off' },
          '$8,2M',
        ],
        total: '$60,3M',
      },
      {
        colegio: 'Colegio Santa María',
        cells: [
          { badge: 'FICOM', tone: 'ficom' },
          '$44,8M',
          { badge: 'NO ELEGIBLE', tone: 'off' },
          '$6,9M',
        ],
        total: '$51,7M',
      },
      {
        colegio: 'Colegio Los Andes',
        cells: [{ badge: 'GRATUIDAD', tone: 'ok' }, '$38,5M', '$21,4M', '$5,8M'],
        total: '$65,7M',
        flagged: true,
      },
      {
        colegio: 'Colegio Cordillera',
        cells: [{ badge: 'GRATUIDAD', tone: 'ok' }, '$33,0M', '$20,7M', '$5,8M'],
        total: '$59,5M',
        flagged: true,
      },
    ],
    note: {
      tone: 'warning',
      lead: 'Regla aplicada:',
      text: 'SEP Preferentes solo se paga en colegios con régimen Gratuidad. Colegio San José y Santa María operan en FICOM, por lo que no son elegibles para este componente — no es un error, es la regla vigente (RN-009).',
    },
  },
  evolution: [228.4, 231.0, 232.6, 234.1, 235.3, 237.2],
  compare: {
    verify: '$237,2M',
    mineduc: '$237,2M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias detectadas este período',
  },
  origin:
    'SEP se calcula sobre la asistencia promedio de alumnos prioritarios y preferentes de cada establecimiento, aplicando los factores vigentes por nivel de enseñanza y el % de transferencia SEP autorizado.',
  config: [
    { label: 'Convenio SEP', value: 'Vigente', tone: 'ok' },
    { label: 'Categoría SEP', value: 'Emergente' },
    { label: '% transferencia', value: '100%' },
    { label: 'Colegios elegibles Preferentes', value: '2 de 4' },
  ],
};

export const PIE_SCREEN: SubvencionScreen = {
  slug: 'pie',
  code: 'PIE',
  badge: 'Programa de Integración Escolar',
  title: 'PIE',
  subtitle:
    'Subvención por alumnos con Necesidades Educativas Especiales — Permanentes y Transitorias.',
  kpis: [
    {
      value: '$101,7M',
      label: 'Total PIE',
      note: '0,0% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '$67,1M',
      label: 'NEE Permanentes',
      note: '66,0% del total PIE',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '$29,8M',
      label: 'NEE Transitorias',
      note: '29,3% del total PIE',
      tone: 'neutral',
      accent: SERIES.ficom,
    },
    {
      value: '$4,8M',
      label: 'En proceso de evaluación',
      note: '4,7% del total PIE',
      tone: 'warning',
      accent: SERIES.warning,
    },
    {
      value: '−$1,3M',
      label: 'Diferencia vs MINEDUC',
      note: '−1,3%',
      tone: 'error',
      accent: SERIES.error,
    },
  ],
  composition: {
    headers: ['Componente', 'Alumnos', 'Monto', 'Participación'],
    rows: [
      { component: 'NEE Permanentes', cells: ['64', '$67,1M', '66,0%'] },
      { component: 'NEE Transitorias', cells: ['142', '$29,8M', '29,3%'] },
      { component: 'En proceso de evaluación', cells: ['9', '$4,8M', '4,7%'], flagged: true },
    ],
    note: {
      tone: 'info',
      text: 'NEE Permanentes corresponde a discapacidades de carácter estable (ej. discapacidad intelectual, sensorial); NEE Transitorias a dificultades específicas de aprendizaje o TEL, con reevaluación periódica.',
    },
  },
  bySchool: {
    headers: ['Colegio', 'Alumnos PIE', 'Permanentes', 'Transitorias', 'Total'],
    rows: [
      { colegio: 'Colegio San José', cells: ['68', '$19,8M', '$8,1M'], total: '$27,9M' },
      {
        colegio: 'Colegio Santa María',
        cells: ['52', '$16,4M', '$6,9M'],
        total: '$23,3M',
        flagged: true,
      },
      { colegio: 'Colegio Los Andes', cells: ['54', '$16,9M', '$7,4M'], total: '$24,3M' },
      { colegio: 'Colegio Cordillera', cells: ['41', '$14,0M', '$7,4M'], total: '$21,4M' },
    ],
    note: {
      tone: 'warning',
      lead: 'Discrepancia detectada:',
      text: 'Colegio Santa María muestra −$1,3M vs. lo pagado por MINEDUC — 3 alumnos con reevaluación PIE pendiente de actualizar en el sistema.',
    },
  },
  evolution: [101.7, 101.7, 101.7, 101.7, 101.7, 101.7],
  compare: {
    verify: '$101,7M',
    mineduc: '$100,4M',
    diff: '−$1,3M',
    diffTone: 'error',
    conclusion: 'Ver evidencia de la diferencia',
  },
  origin:
    'PIE se calcula por alumno diagnosticado y vigente en el sistema, según su categoría (Permanente/Transitoria) y el tipo de establecimiento, sobre asistencia promedio del período.',
  config: [
    { label: 'Colegios con PIE', value: '4 de 4' },
    { label: 'Total alumnos diagnosticados', value: '215' },
    { label: 'En proceso de evaluación', value: '9' },
    { label: 'Última actualización SIGE', value: '08/08/2026' },
  ],
};
