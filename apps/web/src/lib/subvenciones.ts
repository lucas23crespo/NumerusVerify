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
  { label: 'Base', href: '/financiamiento/base' },
  { label: 'SEP', href: '/financiamiento/sep' },
  { label: 'PIE', href: '/financiamiento/pie' },
  { label: 'Carrera Docente', href: '/financiamiento/carrera-docente' },
  { label: 'SNED', href: '/financiamiento/sned' },
  { label: 'FICOM', href: '/financiamiento/ficom' },
  { label: 'Gratuidad', href: '/financiamiento/gratuidad' },
  { label: 'Mantenimiento', href: '/financiamiento/mantenimiento' },
  { label: 'Pro-Retención', href: '/financiamiento/pro-retencion' },
  { label: 'Otros', href: '/financiamiento/otros' },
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

export type PanelNote = {
  readonly tone: 'info' | 'warning';
  readonly lead?: string;
  readonly text: string;
};

/**
 * A table panel: the shape all ten screens build their left column out of.
 *
 * `title` overrides the default the screen would derive from its code, because
 * the mockups name the same slot differently on every page — "Composición de
 * SEP", "Las 3 tablas de FICOM", "Dotación por tramo profesional", "¿Cómo se
 * calcula tu Subvención Base?".
 */
export type TablePanel = {
  readonly title?: string;
  readonly headers: readonly string[];
  readonly rows: readonly CompositionRow[];
  readonly note?: PanelNote;
};

export type SubvencionScreen = {
  readonly slug: string;
  readonly code: string;
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly kpis: readonly KpiStripEntry[];
  /**
   * Optional: four of the ten screens have no composition table at all.
   * Pro-Retención, Mantenimiento and SNED go straight to the per-colegio
   * breakdown, because their amount has no components to decompose.
   */
  readonly composition?: TablePanel;
  readonly bySchool: {
    readonly title?: string;
    readonly headers: readonly string[];
    readonly rows: readonly SchoolRow[];
    readonly note?: PanelNote;
  };
  /**
   * An extra table below the per-colegio breakdown, for the screens that carry
   * one: Gratuidad's effect on SEP Preferentes, Mantenimiento's rendición de
   * uso, SNED's selection history.
   */
  readonly secondary?: TablePanel;
  /**
   * Six monthly totals, in millions of pesos, for the evolution sparkline.
   * Omitted on the screens the mockups draw without one — Carrera Docente,
   * Mantenimiento, SNED and Otros, whose amounts do not move month to month.
   */
  readonly evolution?: readonly number[];
  readonly compare: {
    readonly verify: string;
    readonly mineduc: string;
    readonly diff: string;
    readonly diffTone: 'ok' | 'error';
    readonly conclusion: string;
  };
  /** Defaults to "¿De dónde sale este monto?"; Otros asks a different question. */
  readonly originTitle?: string;
  readonly origin: string;
  /** Defaults to `Configuración {code} del sostenedor`. */
  readonly configTitle?: string;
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

// --- Subvención Base -------------------------------------------------------

export const BASE_SCREEN: SubvencionScreen = {
  slug: 'base',
  code: 'Base',
  badge: 'Determinística',
  title: 'Subvención Base',
  subtitle:
    'El componente que sostiene todo el financiamiento — Factor Base + Ley 19.933, sobre el promedio de asistencia.',
  kpis: [
    {
      value: '$420,8M',
      label: 'Total Subvención Base',
      note: '+1,2% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '92,8%',
      label: 'Promedio aplicable',
      note: 'Mayo-Junio-Julio',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '1.842',
      label: 'Matrícula total',
      note: 'Los 4 colegios',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: '$46.310',
      label: 'Valor USE vigente',
      note: 'Agosto 2026',
      tone: 'neutral',
      accent: SERIES.pie,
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
    title: '¿Cómo se calcula tu Subvención Base?',
    headers: ['Paso', 'Valor', 'Detalle'],
    rows: [
      { component: '1 · Asistencia', cells: ['91,8%'], note: 'Julio 2026' },
      { component: '2 · Promedio aplicable', cells: ['92,8%'], note: 'Mayo + Junio + Julio' },
      {
        component: '3 · Factor Base + L.19.933',
        cells: ['3,7321 USE'],
        note: 'Según tipo de enseñanza y JEC',
      },
      { component: '4 · Valor USE', cells: ['$46.310'], note: 'Vigente agosto 2026' },
      { component: '5 · Resultado', cells: ['$420,8M'], note: 'Total del sostenedor' },
    ],
    note: {
      tone: 'info',
      lead: 'Único componente 100% determinístico:',
      text: 'Este monto se calcula multiplicando la matrícula ponderada por asistencia por el factor de cada nivel de enseñanza (Factor Base + Ley 19.933) y el valor USE vigente — sin componentes condicionales, es la base sobre la que se construyen todas las demás subvenciones.',
    },
  },
  bySchool: {
    title: 'Subvención Base por colegio',
    headers: ['Colegio', 'Tipo enseñanza', 'JEC', 'Matrícula', 'Promedio', 'Total'],
    rows: [
      {
        colegio: 'Colegio San José',
        cells: ['Básica', { badge: 'SÍ', tone: 'ok' }, '612', '93,8%'],
        total: '$147,2M',
      },
      {
        colegio: 'Colegio Santa María',
        cells: ['Media HC', { badge: 'SÍ', tone: 'ok' }, '402', '89,4%'],
        total: '$102,5M',
      },
      {
        colegio: 'Colegio Los Andes',
        cells: ['Básica', { badge: 'NO', tone: 'off' }, '498', '92,1%'],
        total: '$96,4M',
      },
      {
        colegio: 'Colegio Cordillera',
        cells: ['Básica', { badge: 'SÍ', tone: 'ok' }, '330', '92,3%'],
        total: '$74,7M',
      },
    ],
    note: {
      tone: 'info',
      text: 'El factor varía según tipo de enseñanza y Jornada Escolar Completa (JEC) — un colegio con JEC recibe un factor mayor que uno sin JEC del mismo tipo de enseñanza. Ver catálogo completo en Consola → Factores Maestros.',
    },
  },
  evolution: [402.1, 408.4, 411.9, 415.2, 418.0, 420.8],
  compare: {
    verify: '$420,8M',
    mineduc: '$420,8M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — componente determinístico, el más estable de todos',
  },
  origin:
    'La Subvención Base se calcula multiplicando el promedio de asistencia aplicable por la matrícula, el Factor Base (según tipo de enseñanza y JEC) y el valor USE vigente del mes de pago — es la fórmula fundacional de la que derivan SEP, PIE y las demás subvenciones.',
  config: [
    { label: 'Colegios con Base activa', value: '4 de 4', tone: 'ok' },
    { label: 'Versión normativa aplicada', value: 'v2026.1' },
    { label: 'Valor USE vigente', value: '$46.310' },
    { label: 'Próxima revisión USE', value: '01/09/2026' },
  ],
};

// --- Aporte por Gratuidad --------------------------------------------------

export const GRATUIDAD_SCREEN: SubvencionScreen = {
  slug: 'gratuidad',
  code: 'Gratuidad',
  badge: '2 de 4 colegios',
  title: 'Aporte por Gratuidad',
  subtitle:
    'Reemplaza el copago de las familias en los colegios adscritos — y es lo que habilita SEP Preferentes.',
  kpis: [
    {
      value: '+$34,2M',
      label: 'Total Aporte por Gratuidad',
      note: 'Suma al financiamiento',
      tone: 'brand',
      accent: SERIES.gratuidad,
    },
    {
      value: '2 de 4',
      label: 'Colegios en régimen Gratuidad',
      note: 'Los Andes y Cordillera',
      tone: 'neutral',
      accent: SERIES.verify,
    },
    {
      value: '828',
      label: 'Matrícula bajo Gratuidad',
      note: 'De 1.842 total',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: '2 de 4',
      label: 'Elegibles SEP Preferentes',
      note: 'Habilitados por Gratuidad',
      tone: 'neutral',
      accent: SERIES.pie,
    },
    {
      value: '$0',
      label: 'Diferencia vs MINEDUC',
      note: 'Sin discrepancia',
      tone: 'ok',
      accent: SERIES.ok,
    },
  ],
  bySchool: {
    title: 'Aporte por Gratuidad por colegio',
    headers: ['Colegio', 'Régimen', 'Matrícula', 'Aporte', 'SEP Preferentes'],
    rows: [
      {
        colegio: 'Colegio San José',
        cells: [{ badge: 'FICOM', tone: 'ficom' }, '—', 'No aplica'],
        total: 'NO ELEGIBLE',
      },
      {
        colegio: 'Colegio Santa María',
        cells: [{ badge: 'FICOM', tone: 'ficom' }, '—', 'No aplica'],
        total: 'NO ELEGIBLE',
      },
      {
        colegio: 'Colegio Los Andes',
        cells: [{ badge: 'GRATUIDAD', tone: 'ok' }, '498', '+$18,7M'],
        total: 'ELEGIBLE',
        flagged: true,
      },
      {
        colegio: 'Colegio Cordillera',
        cells: [{ badge: 'GRATUIDAD', tone: 'ok' }, '330', '+$15,5M'],
        total: 'ELEGIBLE',
        flagged: true,
      },
    ],
    note: {
      tone: 'warning',
      lead: 'Regla aplicada:',
      text: 'El Aporte por Gratuidad y FICOM son mutuamente excluyentes a nivel de colegio: un establecimiento tiene uno u otro, nunca ambos. Por eso San José y Santa María (en FICOM) no aparecen con monto aquí — su aporte equivalente se paga vía FICOM.',
    },
  },
  secondary: {
    title: '¿Cómo afecta a SEP Preferentes?',
    headers: ['Colegio', 'Convenio SEP', 'Gratuidad', 'SEP Preferentes'],
    rows: [
      {
        component: 'Colegio San José',
        cells: ['Sí', 'No (FICOM)'],
        note: '✕ No elegible',
        flagged: true,
      },
      { component: 'Colegio Los Andes', cells: ['Sí', 'Sí'], note: '✓ Elegible' },
    ],
    note: {
      tone: 'info',
      text: 'SEP Preferentes exige simultáneamente Convenio SEP y régimen Gratuidad. Al ser mutuamente excluyente con FICOM, los colegios en FICOM nunca pueden acceder a este componente, sin importar su convenio SEP.',
    },
  },
  evolution: [31.8, 32.4, 33.0, 33.5, 33.9, 34.2],
  compare: {
    verify: '+$34,2M',
    mineduc: '+$34,2M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — régimen estable, sin condiciones variables mes a mes',
  },
  origin:
    'El aporte por Gratuidad reemplaza el copago que las familias habrían pagado bajo financiamiento compartido — se calcula por alumno matriculado en un colegio adscrito al régimen, sin variables adicionales.',
  config: [
    { label: 'Colegios adscritos', value: '2 de 4' },
    { label: 'Fecha de adscripción', value: 'Mar 2023' },
    { label: 'Renuncia al régimen', value: 'No solicitada', tone: 'ok' },
  ],
};

// --- Carrera Docente -------------------------------------------------------

export const CARRERA_DOCENTE_SCREEN: SubvencionScreen = {
  slug: 'carrera-docente',
  code: 'Carrera Docente',
  badge: '86 docentes',
  title: 'Carrera Docente',
  subtitle:
    'Asignación por tramo profesional de cada docente, según el Registro Público Docente del CPEIP.',
  kpis: [
    {
      value: '$50,8M',
      label: 'Total Carrera Docente',
      note: '+0,3% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '86',
      label: 'Docentes en el sistema',
      note: 'Registrados en CPEIP',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '18',
      label: 'Tramo Avanzado o superior',
      note: '20,9% de la dotación',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: '3',
      label: 'Docentes en proceso de tramificación',
      note: 'Monto estimado',
      tone: 'warning',
      accent: SERIES.warning,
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
    title: 'Dotación por tramo profesional',
    headers: ['Tramo', 'Docentes', 'Asignación unitaria', 'Total'],
    rows: [
      { component: 'Acceso', cells: ['14', '$210.000'], note: '$2,9M' },
      { component: 'Temprano', cells: ['54', '$410.000'], note: '$22,1M' },
      { component: 'Avanzado', cells: ['14', '$980.000'], note: '$13,7M' },
      { component: 'Experto I', cells: ['3', '$1.620.000'], note: '$4,9M' },
      { component: 'Experto II', cells: ['1', '$2.100.000'], note: '$2,1M' },
      {
        component: 'En proceso de tramificación',
        cells: ['3', '—'],
        note: '$5,1M est.',
        flagged: true,
      },
    ],
    note: {
      tone: 'info',
      text: 'El monto por tramo se calcula según años de experiencia, evaluación docente y contexto del establecimiento (rural/alta concentración de prioritarios recibe un factor adicional).',
    },
  },
  bySchool: {
    title: 'Carrera Docente por colegio',
    headers: ['Colegio', 'Docentes', 'Tramo prom.', 'Total'],
    rows: [
      { colegio: 'Colegio San José', cells: ['28', 'Temprano'], total: '$16,9M' },
      { colegio: 'Colegio Santa María', cells: ['19', 'Temprano'], total: '$11,2M' },
      { colegio: 'Colegio Los Andes', cells: ['22', 'Avanzado'], total: '$13,4M' },
      { colegio: 'Colegio Cordillera', cells: ['17', 'Temprano'], total: '$9,3M' },
    ],
  },
  compare: {
    verify: '$50,8M',
    mineduc: '$50,8M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — el Registro Público Docente concuerda con la nómina de Verify',
  },
  origin:
    'Cada docente aporta una asignación fija según su tramo vigente en el Registro Público Docente del CPEIP, con factores adicionales por establecimiento rural o de alta concentración de alumnos prioritarios.',
  configTitle: 'Configuración Carrera Docente',
  config: [
    { label: 'Docentes registrados CPEIP', value: '86 de 86', tone: 'ok' },
    { label: 'Próxima evaluación docente', value: 'Nov 2026' },
    { label: 'Última sincronización CPEIP', value: '10/08/2026' },
  ],
};

// --- SNED ------------------------------------------------------------------

export const SNED_SCREEN: SubvencionScreen = {
  slug: 'sned',
  code: 'SNED',
  badge: 'Bienio 2026-2027',
  title: 'SNED',
  subtitle:
    'Sistema Nacional de Evaluación del Desempeño — bonificación por excelencia académica, evaluada por bienio.',
  kpis: [
    {
      value: '$3,1M',
      label: 'Total SNED',
      note: 'Bienio 2026-2027',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '1 de 4',
      label: 'Colegios seleccionados SNED',
      note: 'Colegio San José',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: 'Grupo B',
      label: 'Grupo homogéneo',
      note: 'Del colegio seleccionado',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: 'Mar 2027',
      label: 'Próxima evaluación SNED',
      note: 'Inicio del proceso',
      tone: 'neutral',
      accent: SERIES.pie,
    },
    {
      value: '$0',
      label: 'Diferencia vs MINEDUC',
      note: 'Sin discrepancia',
      tone: 'ok',
      accent: SERIES.ok,
    },
  ],
  bySchool: {
    title: 'Estado SNED por colegio',
    headers: ['Colegio', 'Grupo homogéneo', 'Índice SNED', 'Estado', 'Bonificación'],
    rows: [
      {
        colegio: 'Colegio San José',
        cells: ['Grupo B', '7,82', { badge: 'SELECCIONADO', tone: 'ok' }],
        total: '$3,1M',
        flagged: true,
      },
      {
        colegio: 'Colegio Santa María',
        cells: ['Grupo B', '6,41', { badge: 'NO SELECCIONADO', tone: 'off' }],
        total: '—',
      },
      {
        colegio: 'Colegio Los Andes',
        cells: ['Grupo C', '6,95', { badge: 'NO SELECCIONADO', tone: 'off' }],
        total: '—',
      },
      {
        colegio: 'Colegio Cordillera',
        cells: ['Grupo C', '6,20', { badge: 'NO SELECCIONADO', tone: 'off' }],
        total: '—',
      },
    ],
    note: {
      tone: 'info',
      text: 'SNED selecciona al 25%-35% de los colegios mejor evaluados dentro de cada grupo homogéneo (definido por características socioeconómicas y de ruralidad similares). La bonificación se paga por 24 meses a docentes y asistentes de la educación del colegio seleccionado.',
    },
  },
  secondary: {
    title: 'Historial de selección SNED',
    headers: ['Bienio', 'Colegio San José', 'Colegio Santa María'],
    rows: [
      { component: '2022-2023', cells: ['No seleccionado', 'No seleccionado'] },
      { component: '2024-2025', cells: ['Seleccionado', 'No seleccionado'] },
      { component: '2026-2027', cells: ['Seleccionado', 'No seleccionado'] },
    ],
  },
  compare: {
    verify: '$3,1M',
    mineduc: '$3,1M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — selección y bonificación coinciden con la resolución vigente',
  },
  origin:
    'El índice SNED se calcula combinando efectividad, superación, iniciativa, mejoramiento de condiciones laborales, igualdad de oportunidades e integración de padres. El resultado se compara contra el promedio de su grupo homogéneo.',
  configTitle: 'Configuración SNED',
  config: [
    { label: 'Colegios en Grupo B', value: '2' },
    { label: 'Colegios en Grupo C', value: '2' },
    { label: 'Vigencia bienio actual', value: 'Ago 2026 – Jul 2028' },
  ],
};

// --- Mantenimiento ---------------------------------------------------------

export const MANTENIMIENTO_SCREEN: SubvencionScreen = {
  slug: 'mantenimiento',
  code: 'Mantenimiento',
  badge: 'Aporte fijo',
  title: 'Mantenimiento',
  subtitle:
    'Aporte fijo por alumno matriculado para infraestructura y equipamiento — sin condiciones de asistencia.',
  kpis: [
    {
      value: '$18,4M',
      label: 'Total Mantenimiento',
      note: '0,0% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '1.842',
      label: 'Matrícula total',
      note: 'Los 4 colegios',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '$9.989',
      label: 'Valor unitario por alumno',
      note: 'Vigente 2026',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: '$0',
      label: 'Diferencia vs MINEDUC',
      note: 'Sin discrepancia',
      tone: 'ok',
      accent: SERIES.ok,
    },
  ],
  bySchool: {
    title: 'Mantenimiento por colegio',
    headers: ['Colegio', 'Matrícula', 'Valor unitario', 'Total'],
    rows: [
      { colegio: 'Colegio San José', cells: ['612', '$9.989'], total: '$6,1M' },
      { colegio: 'Colegio Santa María', cells: ['402', '$9.989'], total: '$4,0M' },
      { colegio: 'Colegio Los Andes', cells: ['498', '$9.989'], total: '$5,0M' },
      { colegio: 'Colegio Cordillera', cells: ['330', '$9.989'], total: '$3,3M' },
    ],
    note: {
      tone: 'info',
      text: 'Aporte fijo mensual por alumno matriculado, sin condiciones de asistencia ni régimen — destinado a mantención de infraestructura, equipamiento y espacios educativos.',
    },
  },
  secondary: {
    title: 'Rendición de uso (informativo)',
    headers: ['Destino', 'Monto'],
    rows: [
      { component: 'Infraestructura', cells: ['$8,3M'] },
      { component: 'Equipamiento', cells: ['$5,5M'] },
      { component: 'Mantención preventiva', cells: ['$4,6M'] },
    ],
    note: {
      tone: 'info',
      text: 'La rendición es informativa dentro de Verify: no condiciona el monto de la subvención, que se paga por matrícula con independencia de cómo se distribuya el gasto.',
    },
  },
  compare: {
    verify: '$18,4M',
    mineduc: '$18,4M',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — aporte fijo, sin variables de cálculo',
  },
  origin:
    'Se calcula multiplicando la matrícula total del establecimiento por el valor unitario vigente — sin variables adicionales, es junto a la Subvención Base uno de los componentes más simples y estables del financiamiento.',
  configTitle: 'Configuración Mantenimiento',
  config: [
    { label: 'Colegios con aporte activo', value: '4 de 4', tone: 'ok' },
    { label: 'Valor unitario vigente', value: '$9.989' },
    { label: 'Próxima revisión de valor', value: '01/03/2027' },
  ],
};

// --- Pro-Retención ---------------------------------------------------------

export const PRO_RETENCION_SCREEN: SubvencionScreen = {
  slug: 'pro-retencion',
  code: 'Pro-Retención',
  badge: '14 beneficiarios',
  title: 'Pro-Retención',
  subtitle:
    'Monto fijo por alumna embarazada, madre o padre adolescente — condicionado a mantener asistencia mínima.',
  kpis: [
    {
      value: '$1,9M',
      label: 'Total Pro-Retención',
      note: '−2,19% vs mes anterior',
      tone: 'brand',
      accent: SERIES.verify,
    },
    {
      value: '14',
      label: 'Alumnos beneficiarios',
      note: 'Inscritos en el programa',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '2',
      label: 'Casos con asistencia crítica',
      note: 'Bajo el mínimo exigido',
      tone: 'error',
      accent: SERIES.error,
    },
    {
      value: '85,7%',
      label: 'Tasa de retención',
      note: '12 de 14 sobre el mínimo',
      tone: 'neutral',
      accent: SERIES.sep,
    },
    {
      value: '−$0,3M',
      label: 'Diferencia vs MINEDUC',
      note: 'Revisar',
      tone: 'error',
      accent: SERIES.error,
    },
  ],
  bySchool: {
    title: 'Pro-Retención por colegio',
    headers: ['Colegio', 'Beneficiarios', 'Asistencia prom.', 'Monto', 'Estado'],
    rows: [
      {
        colegio: 'Colegio San José',
        cells: ['5', '88,2%', '$0,7M'],
        total: 'OK',
      },
      {
        colegio: 'Colegio Santa María',
        cells: ['4', '71,4%', '$0,5M'],
        total: 'EN RIESGO',
        flagged: true,
      },
      {
        colegio: 'Colegio Los Andes',
        cells: ['3', '90,1%', '$0,4M'],
        total: 'OK',
      },
      {
        colegio: 'Colegio Cordillera',
        cells: ['2', '68,0%', '$0,3M'],
        total: 'EN RIESGO',
        flagged: true,
      },
    ],
    note: {
      tone: 'warning',
      lead: '2 casos con asistencia bajo el mínimo exigido:',
      text: 'Si la asistencia cae bajo 50% sin justificación médica, el beneficiario pierde la condición de Pro-Retención el próximo período.',
    },
  },
  evolution: [2.3, 2.2, 2.1, 2.1, 2.0, 1.9],
  compare: {
    verify: '$1,9M',
    mineduc: '$2,2M',
    diff: '−$0,3M',
    diffTone: 'error',
    conclusion:
      'Causa probable: MINEDUC aún no procesa la baja de un beneficiario de Colegio Cordillera que perdió la condición en julio.',
  },
  origin:
    'Se paga un monto fijo mensual por cada alumna embarazada, madre o padre adolescente inscrito en el programa, condicionado a mantener asistencia mínima del 50% salvo justificación médica.',
  configTitle: 'Configuración Pro-Retención',
  config: [
    { label: 'Beneficiarios activos', value: '14' },
    { label: 'Asistencia mínima exigida', value: '50%' },
    { label: 'En riesgo de pérdida', value: '2' },
  ],
};

// --- Otros -----------------------------------------------------------------

export const OTROS_SCREEN: SubvencionScreen = {
  slug: 'otros',
  code: 'Otros',
  badge: '0 activos',
  title: 'Otros',
  subtitle:
    'Componentes de baja frecuencia — ninguno aplica este período, y se muestran para saber bajo qué condición se activarían.',
  kpis: [
    {
      value: '$0,0M',
      label: 'Total Otros',
      note: '0,0% vs mes anterior',
      tone: 'neutral',
      accent: SERIES.verify,
    },
    {
      value: '0',
      label: 'Componentes activos este período',
      note: 'Ninguno cumple condición',
      tone: 'neutral',
      accent: SERIES.mineduc,
    },
    {
      value: '4',
      label: 'Componentes disponibles',
      note: 'No aplican hoy',
      tone: 'neutral',
      accent: SERIES.sep,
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
    title: 'Componentes agrupados en "Otros"',
    headers: ['Componente', 'Monto este período', 'Condición de aplicación'],
    rows: [
      {
        component: 'Asignación de Internado',
        cells: ['$0'],
        note: 'Requiere internado habilitado',
      },
      {
        component: 'Asignación Zona Extrema',
        cells: ['$0'],
        note: 'Requiere ubicación en zona extrema',
      },
      {
        component: 'Bonificación de Ruralidad',
        cells: ['$0'],
        note: 'Requiere matrícula mayoritariamente rural',
      },
      {
        component: 'Ajustes y reliquidaciones puntuales',
        cells: ['$0'],
        note: 'Correcciones excepcionales de períodos anteriores',
      },
    ],
    note: {
      tone: 'info',
      text: '"Otros" es un componente catch-all que agrupa asignaciones de baja frecuencia o baja cuantía. Ninguno de los 4 colegios del sostenedor cumple actualmente las condiciones geográficas o de infraestructura para activarlos — se muestran igual para que sepas qué existe y bajo qué condición se activaría.',
    },
  },
  bySchool: {
    title: 'Condiciones por colegio',
    headers: ['Colegio', 'Zona', 'Ruralidad', 'Internado'],
    rows: [
      { colegio: 'Colegio San José', cells: ['Urbana', 'No'], total: 'No' },
      { colegio: 'Colegio Santa María', cells: ['Urbana', 'No'], total: 'No' },
      { colegio: 'Colegio Los Andes', cells: ['Urbana', 'No'], total: 'No' },
      { colegio: 'Colegio Cordillera', cells: ['Urbana', 'No'], total: 'No' },
    ],
  },
  compare: {
    verify: '$0',
    mineduc: '$0',
    diff: '$0',
    diffTone: 'ok',
    conclusion: 'Sin discrepancias — ningún componente activo que conciliar',
  },
  originTitle: '¿Cuándo se activaría?',
  origin:
    'Estos componentes se activan automáticamente si un colegio cambia de condición geográfica, abre un internado, o si MINEDUC aplica una reliquidación excepcional — no requieren configuración manual del sostenedor.',
  configTitle: 'Configuración',
  config: [
    { label: 'Componentes monitoreados', value: '4' },
    { label: 'Activos este período', value: '0' },
    { label: 'Última revisión de condiciones', value: '01/08/2026' },
  ],
};
