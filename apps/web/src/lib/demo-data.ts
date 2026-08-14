/**
 * Fixture data for the clickable prototype.
 *
 * Every figure here is transcribed from `docs/mockups/*.html` — it is what the
 * CEO drew, nothing more. It is kept in one module, away from the components,
 * so that:
 *
 *   1. it is obvious at a glance that no screen computes anything, and
 *   2. wiring the real API later means deleting this file, not hunting for
 *      literals scattered across fifteen routes.
 *
 * Nothing in here is a calculation. No subsidy formula is implemented anywhere
 * in this app — the official USE / SEP / PIE / FICOM catalogue does not exist
 * yet (CLAUDE.md §6.3, docs/30-decisiones-pendientes.md).
 */

export const PERIOD = 'JULIO 2026';

/**
 * Categorical series colours.
 *
 * These are `var()` references, not hexes, so a series stays in step with
 * `--color-series-*` in globals.css instead of drifting from it — the previous
 * copy of this table had been out of date with the tokens for three of six
 * entries. They resolve fine in an SVG `fill`/`stroke` and in an inline
 * `style`, which is everywhere this table is read.
 *
 * The series palette is theme-INVARIANT by design (see the theme contract in
 * globals.css): a chart looks the same on light and dark.
 */
export const SERIES = {
  verify: 'var(--color-series-1)',
  mineduc: 'var(--color-series-2)',
  sep: 'var(--color-series-3)',
  pie: 'var(--color-series-4)',
  ficom: 'var(--color-series-5)',
  gratuidad: 'var(--color-series-6)',
  warning: 'var(--color-state-warning)',
  error: 'var(--color-state-error)',
  ok: 'var(--color-state-ok)',
} as const;

// --- home ------------------------------------------------------------------

export const HOME_KPIS = [
  {
    label: 'Colegios auditados',
    value: '847',
    unit: '/ 850',
    foot: '99.6% de cobertura activa',
    trend: [26, 22, 24, 14, 16, 8, 10, 4].map((y) => 34 - y),
    trendColor: SERIES.verify,
  },
  {
    label: 'Monto conciliado',
    value: '184.3K',
    unit: 'UF',
    delta: { direction: 'up' as const, tone: 'warning' as const, text: '4.2%' },
    trend: [24, 26, 18, 20, 10, 14, 6, 2].map((y) => 34 - y),
    trendColor: SERIES.mineduc,
  },
  {
    label: 'Discrepancias abiertas',
    value: '12',
    foot: '3 críticas · 9 en revisión',
    delta: { direction: 'down' as const, tone: 'error' as const, text: '12%' },
    trend: [4, 10, 8, 16, 14, 22, 20, 28].map((y) => 34 - y),
    trendColor: SERIES.error,
    valueClassName: 'text-state-error-ink',
  },
  {
    label: 'Tasa conciliación',
    value: '99.4',
    unit: '%',
    foot: 'meta: 99.0%',
    delta: { direction: 'up' as const, tone: 'neutral' as const, text: '0.6pp' },
    trend: [20, 18, 22, 12, 16, 8, 10, 6].map((y) => 34 - y),
    trendColor: SERIES.ok,
  },
];

/** Monthly totals in thousands of UF, February–July, as drawn in `home.html`. */
export const CONCILIATION_SERIES = {
  months: ['Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
  lines: [
    { key: 'SEP', color: SERIES.verify, values: [40, 60, 80, 95, 130, 170] },
    { key: 'PIE', color: SERIES.mineduc, values: [20, 30, 40, 70, 90, 120] },
    { key: 'FICOM', color: SERIES.ficom, values: [8, 12, 18, 30, 40, 62] },
  ],
} as const;

export const DISCREPANCY_SPLIT = [
  { label: 'Conciliados', percent: 78, color: SERIES.verify },
  { label: 'En revisión', percent: 15, color: SERIES.warning },
  { label: 'Discrepancia', percent: 7, color: SERIES.error },
] as const;

export const RECENT_AUDITS = [
  { rbd: '25393', colegio: 'Liceo San Andrés', monto: '1.284,50', estado: 'ok' },
  { rbd: '18204', colegio: 'Colegio Los Aromos', monto: '942,10', estado: 'warning' },
  { rbd: '30112', colegio: 'Escuela Cordillera', monto: '2.011,75', estado: 'error' },
  { rbd: '27650', colegio: 'Colegio Nueva Alianza', monto: '1.560,00', estado: 'ok' },
  { rbd: '19887', colegio: 'Instituto del Valle', monto: '870,30', estado: 'ok' },
] as const;

export const AUDIT_STATE_LABEL = {
  ok: 'Conciliado',
  warning: 'Revisión',
  error: 'Discrepancia',
} as const;

export const RECENT_ACTIVITY = [
  {
    tone: 'error' as const,
    strong: 'Discrepancia detectada',
    rest: ' en RBD 30112',
    time: 'HACE 12 MIN',
  },
  {
    tone: 'ok' as const,
    strong: '27 colegios',
    // The mockup says "conciliados automáticamente". CLAUDE.md rule #6 forbids
    // that wording: the system classifies, a human Auditor approves. Reworded
    // deliberately — this is one of the points where the mockup contradicts the
    // product's own rules.
    rest: ' clasificados dentro de tolerancia — pendientes de aprobación',
    time: 'HACE 1 H',
  },
  {
    tone: 'warning' as const,
    strong: 'Revisión manual',
    rest: ' asignada — RBD 18204',
    time: 'HACE 3 H',
  },
  {
    tone: 'neutral' as const,
    strong: 'PIE julio',
    rest: ' — informe mensual exportado',
    time: 'AYER, 18:04',
  },
];

// --- carga de asistencia ---------------------------------------------------

export const UPLOAD_FILES = [
  {
    name: 'Asistencia_Julio2026_RBD25393.xlsx',
    meta: '2.4 MB · COMPLETADO',
    tone: 'ok' as const,
    estado: 'Validado',
  },
  {
    name: 'Asistencia_Julio2026_Lote2.xlsx',
    meta: '18.1 MB · SUBIENDO — 64%',
    tone: 'pending' as const,
    estado: 'Procesando',
    progress: 64,
  },
];

export const VALIDATION_ROWS = [
  {
    rbd: '25393',
    colegio: 'Liceo San Andrés',
    dias: '21 / 21',
    asistencia: '93.4%',
    tone: 'ok' as const,
    estado: 'Válido',
  },
  {
    rbd: '18204',
    colegio: 'Colegio Los Aromos',
    dias: '19 / 21',
    asistencia: '88.1%',
    tone: 'warning' as const,
    estado: 'Días faltantes',
  },
  {
    rbd: '30112',
    colegio: 'Escuela Cordillera',
    dias: '21 / 21',
    asistencia: '—',
    tone: 'error' as const,
    estado: 'RBD no coincide',
  },
  {
    rbd: '27650',
    colegio: 'Colegio Nueva Alianza',
    dias: '21 / 21',
    asistencia: '95.0%',
    tone: 'ok' as const,
    estado: 'Válido',
  },
  {
    rbd: '19887',
    colegio: 'Instituto del Valle',
    dias: '21 / 21',
    asistencia: '90.6%',
    tone: 'ok' as const,
    estado: 'Válido',
  },
];

export const UPLOAD_SUMMARY = [
  { label: 'Colegios procesados', value: '247', tone: 'plain' as const },
  { label: 'Registros válidos', value: '241', tone: 'plain' as const },
  { label: 'Con advertencias', value: '5', tone: 'warning' as const },
  { label: 'Con errores', value: '1', tone: 'error' as const },
];

export const UPLOAD_STEPS = [
  { label: 'Archivo recibido', state: 'done' as const },
  { label: 'Formato verificado', state: 'done' as const },
  { label: 'Validando RBD contra padrón MINEDUC', state: 'current' as const },
  { label: 'Cálculo de factores SEP/PIE/FICOM', state: 'pending' as const },
  { label: 'Conciliación con liquidación', state: 'pending' as const },
];

// --- proyecciones ----------------------------------------------------------

export const PROJECTION_KPIS = [
  {
    label: 'Proyección Dic 2026',
    value: '212.8K',
    unit: 'UF',
    delta: { direction: 'up' as const, tone: 'ok' as const, text: '15.4% vs. actual' },
  },
  {
    label: 'Confianza del modelo',
    value: '91',
    unit: '%',
    foot: 'Basado en 11 meses de datos',
  },
  {
    label: 'Riesgo por asistencia',
    value: '3',
    foot: 'Colegios bajo el umbral SEP',
    valueClassName: 'text-state-pending',
  },
];

export const PROJECTION_SCENARIOS = [
  { label: 'Escenario base', color: SERIES.verify },
  { label: 'Asistencia -5%', color: SERIES.warning },
  { label: 'Asistencia -10%', color: SERIES.error },
];

/** Historic months then projected months; `212.8K UF` is the December figure. */
export const PROJECTION_CHART = {
  historicLabels: ['Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
  projectedLabels: ['Ago', 'Sep', 'Oct', 'Nov'],
  historic: [30, 45, 60, 70, 100, 120],
  base: [120, 140, 158, 178, 195],
  low: [120, 128, 138, 150, 160],
  bandHigh: [135, 155, 175, 196, 210],
  bandLow: [110, 118, 128, 140, 150],
} as const;

export const PROJECTION_BY_GRANT = [
  { tipo: 'SEP', actual: '98.400', proyectado: '112.600', trend: '+14.4%', up: true },
  { tipo: 'PIE', actual: '61.200', proyectado: '68.900', trend: '+12.6%', up: true },
  { tipo: 'FICOM', actual: '24.700', proyectado: '26.100', trend: '+5.7%', up: true },
  { tipo: 'Subv. regular', actual: '2.100', proyectado: '1.950', trend: '-7.1%', up: false },
];

export const PROJECTION_ASSUMPTIONS = [
  { label: 'Asistencia promedio proyectada', value: '91.2%' },
  { label: 'Reajuste USE estimado (dic)', value: '+3.1%' },
  { label: 'Matrícula nueva estimada', value: '+420 alumnos' },
  { label: 'Colegios con riesgo de baja SEP', value: '3 colegios', tone: 'pending' as const },
  { label: 'Última actualización de factores', value: '18 jul 2026' },
];

// --- reportes avanzados ----------------------------------------------------

export const REPORT_TYPES = [
  {
    name: 'Voucher contable',
    description: 'Propuesta de asiento debe/haber',
    badge: '★ Más pedido',
    color: SERIES.verify,
  },
  { name: 'Conciliación', description: 'Resumen por colegio y periodo', color: SERIES.mineduc },
  { name: 'Discrepancias', description: 'Detalle de casos abiertos', color: SERIES.error },
  { name: 'Por subvención', description: 'SEP / PIE / FICOM', color: SERIES.warning },
  { name: 'Auditoría completa', description: 'Todos los módulos', color: SERIES.ficom },
];

export const VOUCHER_PREVIEW = {
  numero: 'VC-2026-07-0842',
  generado: '28 JUL 2026, 14:20',
  estado: 'PENDIENTE DE APROBACIÓN',
  glosa: 'Conciliación SEP RBD 25393 — jul 2026',
  fecha: '31-07-2026',
  // The mockup labels the origin "Conciliación automática". Rule #6 of
  // CLAUDE.md: the system classifies, it never concludes. Reworded so the
  // preview does not claim an approval that has not happened — note that the
  // same document's own status field already says "pendiente de aprobación".
  origen: 'Clasificado dentro de tolerancia por el motor',
  lines: [
    { cuenta: '1.1.05 · Cuentas por cobrar SEP', debe: '1.284,50', haber: '—' },
    { cuenta: '4.1.02 · Ingresos SEP', debe: '—', haber: '1.284,50' },
  ],
  total: '1.284,50 = 1.284,50',
};

export const GENERATED_REPORTS = [
  {
    nombre: 'Voucher_VC-2026-07-0842.pdf',
    tipo: 'Voucher contable',
    generado: 'Hoy, 14:20',
    formato: 'PDF',
    color: SERIES.verify,
  },
  {
    nombre: 'Conciliación_Julio2026.pdf',
    tipo: 'Conciliación',
    generado: 'Hoy, 14:20',
    formato: 'PDF',
    color: SERIES.mineduc,
  },
  {
    nombre: 'Discrepancias_Q2_2026.xlsx',
    tipo: 'Discrepancias',
    generado: 'Ayer, 09:12',
    formato: 'XLSX',
    color: SERIES.error,
  },
  {
    nombre: 'Auditoria_Completa_S1.pdf',
    tipo: 'Auditoría completa',
    generado: '24 jul 2026',
    formato: 'PDF',
    color: SERIES.ficom,
  },
  {
    nombre: 'SEP_Junio2026.csv',
    tipo: 'Por subvención',
    generado: '2 jul 2026',
    formato: 'CSV',
    color: SERIES.warning,
  },
];

export const SCHEDULED_REPORTS = [
  {
    nombre: 'Conciliación mensual — Dirección',
    frecuencia: 'CADA 1° DÍA HÁBIL · 08:00',
    tone: 'ok' as const,
    on: true,
  },
  {
    nombre: 'Resumen SEP/PIE/FICOM — Equipo auditoría',
    frecuencia: 'CADA LUNES · 07:30',
    tone: 'warning' as const,
    on: true,
  },
  {
    nombre: 'Auditoría completa trimestral',
    frecuencia: 'TRIMESTRAL · DESACTIVADO',
    tone: 'neutral' as const,
    on: false,
  },
];

// --- configuración · notificaciones ----------------------------------------

export const NOTIFICATION_CHANNELS = [
  {
    label: 'Correo electrónico',
    hint: 'jonathan@numerus.cl',
    on: true,
  },
  {
    label: 'Notificaciones en sistema',
    hint: 'Centro de notificaciones dentro de Numerus Verify',
    on: true,
  },
  {
    label: 'SMS para alertas críticas',
    hint: 'Solo discrepancias marcadas como críticas',
    on: false,
  },
  {
    label: 'Resumen diario',
    hint: 'Correo con el estado general a las 08:00',
    on: true,
  },
];

export const NOTIFICATION_RULES = [
  {
    evento: 'Discrepancia crítica',
    tone: 'error' as const,
    sistema: true,
    correo: true,
    sms: true,
  },
  {
    evento: 'Requiere revisión',
    tone: 'pending' as const,
    sistema: true,
    correo: false,
    sms: false,
  },
  {
    // The mockup says "Conciliación completada". A conciliation is only
    // complete once an Auditor signs it (CLAUDE.md rule #6), so the event the
    // engine can actually emit is the classification, not the verdict.
    evento: 'Clasificación dentro de tolerancia',
    tone: 'ok' as const,
    sistema: true,
    correo: false,
    sms: false,
  },
  {
    evento: 'Nueva sincronización MINEDUC',
    tone: 'neutral' as const,
    sistema: true,
    correo: false,
    sms: false,
  },
];

// --- configuración · seguridad ---------------------------------------------

export const ACTIVE_SESSIONS = [
  {
    dispositivo: 'MacBook Pro — Chrome',
    nota: 'SESIÓN ACTUAL',
    ubicacion: 'Santiago, Chile',
    actividad: 'Ahora',
    tone: 'ok' as const,
    current: true,
  },
  {
    dispositivo: 'iPhone 15 — App Numerus',
    ubicacion: 'Santiago, Chile',
    actividad: 'Hace 3 h',
    tone: 'neutral' as const,
    current: false,
  },
  {
    dispositivo: 'Windows — Edge',
    ubicacion: 'Valparaíso, Chile',
    actividad: 'Hace 2 días · sin verificar',
    tone: 'warning' as const,
    current: false,
  },
];

export const ACCESS_LOG = [
  {
    tone: 'ok' as const,
    strong: 'Inicio de sesión exitoso',
    rest: ' desde MacBook Pro',
    time: 'HOY, 09:14 · SANTIAGO, CHILE',
  },
  {
    tone: 'warning' as const,
    strong: 'Intento de acceso no verificado',
    rest: ' desde Windows — Edge',
    time: 'HACE 2 DÍAS · VALPARAÍSO, CHILE',
  },
  {
    tone: 'neutral' as const,
    strong: 'Contraseña actualizada',
    rest: '',
    time: '12 JUN 2026, 16:20',
  },
];

// --- configuración · integraciones -----------------------------------------

export const SIGE_PAYMENT_ORDERS = [
  {
    rbd: '25393',
    colegio: 'Liceo San Andrés',
    montoSige: '1.284,50',
    montoCalculado: '1.284,50',
    tone: 'ok' as const,
    estado: 'Validado',
    diff: false,
  },
  {
    rbd: '18204',
    colegio: 'Colegio Los Aromos',
    montoSige: '942,10',
    montoCalculado: '918,40',
    tone: 'warning' as const,
    estado: 'Diferencia 0,24 UF',
    diff: true,
  },
  {
    rbd: '30112',
    colegio: 'Escuela Cordillera',
    montoSige: '2.011,75',
    montoCalculado: '1.786,20',
    tone: 'error' as const,
    estado: 'Matrícula no coincide',
    diff: true,
  },
  {
    rbd: '27650',
    colegio: 'Colegio Nueva Alianza',
    montoSige: '1.560,00',
    montoCalculado: '1.560,00',
    tone: 'ok' as const,
    estado: 'Validado',
    diff: false,
  },
];

export const SIGE_HISTORY = [
  {
    tone: 'ok' as const,
    strong: '244 de 247 RBD validados',
    rest: ' sin diferencias',
    time: 'HOY, 07:45',
  },
  {
    tone: 'error' as const,
    strong: 'RBD 30112',
    rest: ' — matrícula SIGE no coincide con reporte cargado',
    time: 'HOY, 07:44',
  },
  {
    tone: 'neutral' as const,
    strong: 'Certificado digital renovado',
    rest: '',
    time: '15 JUN 2026',
  },
];

export const ELEV_AVERAGES = [
  {
    rbd: '25393',
    colegio: 'Liceo San Andrés',
    dias: '21 / 21',
    promedio: '93.4%',
    tone: 'ok' as const,
    estado: 'Calculado',
  },
  {
    rbd: '18204',
    colegio: 'Colegio Los Aromos',
    dias: '13 / 21',
    promedio: '—',
    tone: 'warning' as const,
    estado: 'Bajo el umbral mínimo',
  },
  {
    rbd: '30112',
    colegio: 'Escuela Cordillera',
    dias: '0 / 21',
    promedio: '—',
    tone: 'error' as const,
    estado: 'Sin datos en Elev',
  },
  {
    rbd: '27650',
    colegio: 'Colegio Nueva Alianza',
    dias: '21 / 21',
    promedio: '95.0%',
    tone: 'ok' as const,
    estado: 'Calculado',
  },
];

export const ELEV_HISTORY = [
  {
    tone: 'ok' as const,
    strong: '846 colegios',
    rest: ' con promedio recalculado',
    time: 'HOY, 06:15',
  },
  {
    tone: 'error' as const,
    strong: 'RBD 30112',
    rest: ' sin registro de asistencia en Elev para julio',
    time: 'HOY, 06:14',
  },
  {
    tone: 'neutral' as const,
    strong: 'Conexión establecida',
    rest: ' con Elev Educación',
    time: '10 JUN 2026, 11:02',
  },
];

export const FINANZAS_ACCOUNT_MAP = [
  {
    origen: 'Subvención SEP conciliada',
    cuenta: '4.1.02 · Ingresos SEP',
    flujo: 'Operación',
    mapped: true,
  },
  {
    origen: 'Subvención PIE conciliada',
    cuenta: '4.1.03 · Ingresos PIE',
    flujo: 'Operación',
    mapped: true,
  },
  {
    origen: 'Discrepancia — ajuste por diferencia',
    cuenta: '5.3.01 · Ajustes por subvención',
    flujo: 'Sin mapear',
    mapped: false,
  },
  {
    origen: 'FICOM conciliado',
    cuenta: '4.1.04 · Ingresos FICOM',
    flujo: 'Operación',
    mapped: true,
  },
];

export const FINANZAS_HISTORY = [
  {
    tone: 'ok' as const,
    strong: '847 registros sincronizados',
    rest: ' sin errores',
    time: 'HOY, 08:32',
  },
  {
    tone: 'warning' as const,
    strong: '3 registros con cuenta sin mapear',
    rest: ' — RBD 30112, 27650, 19887',
    time: 'HOY, 08:31',
  },
  {
    tone: 'neutral' as const,
    strong: 'Conexión establecida',
    rest: ' con Numerus Finanzas — entorno Producción',
    time: '10 JUN 2026, 11:02',
  },
];
