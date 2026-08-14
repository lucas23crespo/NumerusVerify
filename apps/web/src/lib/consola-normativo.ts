/**
 * Fixture data for the Gobierno Normativo screens of the Consola.
 *
 * Transcribed from the `numerus-verify-consola-*.html` mockups. Nothing here is
 * computed — see the header of `demo-data.ts`. In particular the factor and
 * rule counts below are the mockup's numbers, NOT a real catalogue: the
 * official USE / SEP / PIE / FICOM formula catalogue does not exist yet, and it
 * is the blocking dependency for this whole area.
 */

/** The version banner every Gobierno Normativo screen is read under. */
export const NORMATIVE_VERSION = {
  code: 'v2026.05.15',
  name: 'Modelo Normativo 2026-05',
  vigencia: 'Desde 15/05/2026',
  state: 'VIGENTE',
  systemDate: '15/05/2026 09:24',
};

export const NORMATIVO_KPIS = [
  {
    value: '239',
    label: 'Factores normativos',
    note: '100% vigentes',
    tone: 'brand' as const,
    accent: 'var(--color-series-1)',
  },
  {
    value: '12',
    label: 'Reglas de promedio',
    note: '100% vigentes',
    tone: 'neutral' as const,
    accent: 'var(--color-series-5)',
  },
  {
    value: '56',
    label: 'Parámetros activos',
    note: '2 pendientes de ajuste',
    tone: 'neutral' as const,
    accent: 'var(--color-series-2)',
  },
  {
    value: '0',
    label: 'Cambios críticos sin publicar',
    note: 'Todo al día',
    tone: 'ok' as const,
    accent: 'var(--color-series-6)',
  },
  {
    value: '1.248',
    label: 'Colegios impactados',
    note: '100% operativos',
    tone: 'neutral' as const,
    accent: 'var(--color-series-3)',
  },
  {
    value: '98%',
    label: 'Salud del modelo',
    note: 'Excelente',
    tone: 'ok' as const,
    accent: 'var(--color-series-6)',
  },
];

/** "Estado del modelo normativo" — each component and how much of it is live. */
export const MODEL_STATUS = [
  { label: 'Factores normativos', value: '239/239', tone: 'ok' as const },
  { label: 'Reglas de promedio', value: '12/12', tone: 'ok' as const },
  { label: 'Reglas de negocio', value: '38/38', tone: 'ok' as const },
  { label: 'Parámetros', value: '56/56 · 2 pend.', tone: 'warning' as const },
];

/** Changes with a future vigencia date — the calendar the team works against. */
export const UPCOMING_CHANGES = [
  {
    day: '01',
    month: 'JUN',
    title: 'Reajuste subvenciones 2° sem.',
    impact: 'Impacta: SEP, FICOM, PIE',
    state: 'EN REVISIÓN',
  },
  {
    day: '15',
    month: 'JUN',
    title: 'Actualización SNED 2026',
    impact: 'Impacta: SNED',
    state: 'PEND. QA',
  },
];

export const QA_RISKS = [
  { label: 'Pruebas pendientes', value: '3', tone: 'error' as const },
  { label: 'Reglas sin prueba asociada', value: '1', tone: 'warning' as const },
  { label: 'Inconsistencias detectadas', value: '0', tone: 'ok' as const },
  { label: 'Cambios en implementación', value: '2', tone: 'neutral' as const },
];

/** Factor coverage per subvención. */
export const MODEL_COVERAGE = [
  { label: 'SEP', count: 62 },
  { label: 'FICOM', count: 34 },
  { label: 'SNED', count: 28 },
  { label: 'Pro-retención', count: 11 },
  { label: 'Otros (PIE, LEA, etc.)', count: 104 },
  { label: 'Total', count: 239 },
];

/**
 * The seven stages a figure passes through, asistencia to MINEDUC validation.
 *
 * This chain is the product's actual thesis — every monto can be walked back
 * through it — so it appears on the hub and again, expanded, on Trazabilidad.
 */
export const CALC_CHAIN = [
  { step: 1, title: 'Asistencia', sub: 'Origen de datos', color: 'var(--color-series-1)' },
  { step: 2, title: 'Promedio', sub: '12 reglas activas', color: 'var(--color-series-2)' },
  { step: 3, title: 'Reglas', sub: '38 reglas de negocio', color: 'var(--color-series-5)' },
  { step: 4, title: 'Factores', sub: '239 factores', color: 'var(--color-brand)' },
  { step: 5, title: 'Parámetros', sub: '56 parámetros', color: 'var(--color-series-4)' },
  { step: 6, title: 'Cálculo', sub: 'Motor Verify', color: 'var(--color-series-3)' },
  {
    step: 7,
    title: 'Validación MINEDUC',
    sub: '100% operativo',
    color: 'var(--color-series-6)',
  },
];

export const LAST_INTEGRAL_VALIDATION = {
  when: '15/05/2026 08:47',
  result: 'OK',
};

export const QUICK_ACCESS = [
  { label: 'Factores', note: '239 factores normalizados', href: '/consola/normativo/factores' },
  { label: 'Reglas', note: '50 reglas (12 promedio)', href: '/consola/normativo/reglas' },
  { label: 'Parámetros', note: '56 parámetros activos', href: '/consola/normativo/parametros' },
  { label: 'Versionado', note: 'Historial de versiones', href: '/consola/normativo/versionado' },
  { label: 'QA y Validación', note: 'Pruebas y validaciones', href: '/consola/normativo/qa' },
];

export const NORMATIVO_ACTIVITY = [
  {
    text: 'Se publicó nueva versión v2026.05.15',
    meta: 'María Paz González · 15/05/2026 08:47',
  },
  {
    text: 'Parámetro modificado: Valor UF Mayo 2026',
    meta: 'José Fernández · 15/05/2026 07:32',
  },
  {
    text: 'Prueba ejecutada: SEP - Cálculo Subvención (OK, 24 casos)',
    meta: 'Sistema QA · 14/05/2026 21:13',
  },
  {
    text: 'Carga fuente normativa: Ord. N°1234/2026',
    meta: 'María Paz González · 14/05/2026 18:24',
  },
];
