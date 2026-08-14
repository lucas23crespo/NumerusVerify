/**
 * Fixture data for Trazabilidad — the chain from asistencia to a paid monto.
 *
 * This screen is the product's thesis made literal: every figure Verify
 * produces can be walked back through seven steps to the attendance record it
 * came from, naming the rule, the factor and the parameter used at each one.
 * Transcribed from the mockup; nothing is computed.
 */

export const TRACE_QUERY = {
  colegio: 'San José de la Montaña',
  periodo: 'Abril 2026',
  subvencion: 'Subvención Base',
  tipoCalculo: 'Motor Subvenciones',
  consultadaEl: '15/05/2026 09:22',
};

export const TRACE_RESULT = {
  verify: '$42.483.292',
  mineduc: '$42.301.845',
  diff: '−$181.447',
  diffPct: '−0,43%',
  state: 'COINCIDENCIA MENOR',
  stateNote: 'Dentro de tolerancia',
  confidence: 99.71,
};

/** The seven steps, each carrying the value it produced and where it came from. */
export const TRACE_STEPS = [
  {
    step: 1,
    title: 'Asistencia',
    value: '91,82%',
    sub: 'Asistencia del mes · Fuente: Geovictoria',
    color: 'var(--color-series-1)',
  },
  {
    step: 2,
    title: 'Promedio aplicable',
    value: '90,74%',
    sub: 'Promedio utilizado · Regla REG-PROM-006',
    color: 'var(--color-series-2)',
  },
  {
    step: 3,
    title: 'Reglas',
    value: 'REG-SUB-042',
    sub: 'Regla de negocio · Educación Básica JEC',
    color: 'var(--color-series-5)',
  },
  {
    step: 4,
    title: 'Factores',
    value: '3,42033 USE',
    sub: 'Factor principal · FAC-110',
    color: 'var(--color-brand)',
  },
  {
    step: 5,
    title: 'Parámetros',
    value: '$39.012,45',
    sub: 'USE base mensual · Zona Urbana · Ley 19.933',
    color: 'var(--color-series-4)',
  },
  {
    step: 6,
    title: 'Cálculo',
    value: '$42.483.292',
    sub: 'Resultado Verify · Fórmula aplicada',
    color: 'var(--color-series-3)',
  },
  {
    step: 7,
    title: 'Resultado final',
    value: '$42.483.292',
    sub: 'Pago MINEDUC: $42.301.845',
    color: 'var(--color-series-6)',
  },
];

export const TRACE_ROWS = [
  {
    step: '1',
    element: 'Asistencia del mes',
    detail: 'Abril 2026',
    value: '91,82%',
    origin: 'Geovictoria',
  },
  {
    step: '2',
    element: 'Promedio utilizado',
    detail: 'Promedio real (mar-abr-may)',
    value: '90,74%',
    origin: 'Regla REG-PROM-006',
  },
  {
    step: '3',
    element: 'Regla aplicada',
    detail: 'Educación Básica JEC',
    value: 'Aplicada',
    origin: 'Reglas de negocio',
  },
  {
    step: '4',
    element: 'Factor principal',
    detail: 'Ed. Básica 1° a 6° JEC',
    value: '3,42033 USE',
    origin: 'FAC-110',
  },
  {
    step: '5',
    element: 'Parámetros utilizados',
    detail: 'USE base mensual, Zona, Ley aplicable, Tipo establecimiento',
    value: '$39.012,45',
    origin: 'Parámetros',
  },
  {
    step: '6',
    element: 'Fórmula aplicada',
    detail: 'Motor Subvenciones',
    value: 'Ver fórmula',
    origin: 'Motor de cálculo',
  },
  {
    step: '7',
    element: 'Resultado Verify',
    detail: 'Subvención Base',
    value: '$42.483.292',
    origin: 'Verify',
  },
];

/**
 * The formula, and what each symbol stood for in THIS run.
 *
 * The values are inlined next to the legend deliberately: a formula with
 * abstract symbols tells an auditor nothing they can check, and the whole point
 * of the screen is that the arithmetic can be redone by hand.
 */
export const TRACE_FORMULA = {
  expression: 'SB = (PM × FM × FA) × (1 + AJ) − DE',
  legend: [
    { symbol: 'SB', meaning: 'Subvención Base', value: '$42.483.292' },
    { symbol: 'PM', meaning: 'Promedio aplicable', value: '90,74%' },
    { symbol: 'FM', meaning: 'Factor principal', value: '3,42033 USE' },
    { symbol: 'FA', meaning: 'Ajuste normativo', value: '0,00%' },
    { symbol: 'DE', meaning: 'Descuentos', value: '0' },
  ],
};

export const TRACE_VALIDATIONS = [
  'Asistencia válida',
  'Regla vigente',
  'Factores vigentes',
  'Parámetros vigentes',
  'Fórmula consistente',
];

export const TRACE_COMPARISON = [
  { concept: 'Subvención Base', verify: '$42.483.292', mineduc: '$42.301.845', diff: '−$181.447' },
  { concept: 'Descuentos', verify: '$0', mineduc: '$0', diff: '$0' },
  { concept: 'Total', verify: '$42.483.292', mineduc: '$42.301.845', diff: '−$181.447' },
];

export const TRACE_DOCS = [
  'Detalle de cálculo (PDF)',
  'Trazabilidad técnica (JSON)',
  'Regla REG-SUB-042 (PDF)',
  'Factor FAC-110 (PDF)',
];
