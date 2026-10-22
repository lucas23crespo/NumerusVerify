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

import {
  auditState,
  calculadoJulio,
  colegiosOf,
  formatPermille,
  formatUf,
  largestDiscrepancy,
  PORTAL_SOSTENEDOR_ID,
  pagadoJulio,
  pendingCursos,
} from './cartera';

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

// --- carga de asistencia ---------------------------------------------------

// --- proyecciones ----------------------------------------------------------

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

/*
 * The Portal's SIGE and Elev integration screens, derived from the demo cartera
 * and limited to the Portal's own sostenedor: a client's integration page must
 * never list another sostenedor's colegios, and its figures must be the same
 * ones as the Resumen and Verify vs MINEDUC.
 */
const PORTAL_COLEGIOS = colegiosOf(PORTAL_SOSTENEDOR_ID);

export const SIGE_PAYMENT_ORDERS = PORTAL_COLEGIOS.map((col) => {
  const state = auditState(col);
  const unpaid = state === 'sin_auditar';
  return {
    rbd: col.rbd,
    colegio: col.nombre,
    montoSige: unpaid ? '—' : formatUf(pagadoJulio(col)),
    montoCalculado: formatUf(calculadoJulio(col)),
    tone:
      state === 'discrepancia'
        ? ('error' as const)
        : unpaid
          ? ('warning' as const)
          : ('ok' as const),
    estado:
      state === 'discrepancia'
        ? `Diferencia ${formatUf(col.diferencia, { sign: true })} UF`
        : unpaid
          ? 'Sin orden de pago'
          : 'Dentro de tolerancia',
    diff: state === 'discrepancia',
  };
});

const SIGE_AUDITED = PORTAL_COLEGIOS.filter((col) => auditState(col) !== 'sin_auditar');
const SIGE_LARGEST = largestDiscrepancy(PORTAL_COLEGIOS);

export const SIGE_HISTORY = [
  {
    tone: 'ok' as const,
    strong: `${SIGE_AUDITED.length} de ${PORTAL_COLEGIOS.length} RBD con orden de pago`,
    rest: ' de julio',
    time: 'HOY, 07:45',
  },
  ...(SIGE_LARGEST
    ? [
        {
          tone: 'error' as const,
          strong: `RBD ${SIGE_LARGEST.rbd}`,
          rest: ` — pago distinto al calculado en ${SIGE_LARGEST.diferenciaEn}`,
          time: 'HOY, 07:44',
        },
      ]
    : []),
  {
    tone: 'neutral' as const,
    strong: 'Certificado digital renovado',
    rest: '',
    time: '15 JUN 2026',
  },
];

export const ELEV_AVERAGES = PORTAL_COLEGIOS.map((col) => {
  const missing = col.cursos.filter((cur) => cur.real === null).length;
  return {
    rbd: col.rbd,
    colegio: col.nombre,
    dias: `${col.cursos.length - missing} / ${col.cursos.length} cursos`,
    promedio: `${formatPermille(col.asistenciaReal)}%`,
    tone: missing ? ('warning' as const) : ('ok' as const),
    estado: missing ? `${missing} ${missing === 1 ? 'curso' : 'cursos'} sin lectura` : 'Calculado',
  };
});

const ELEV_PENDING = pendingCursos(PORTAL_COLEGIOS);

export const ELEV_HISTORY = [
  {
    tone: 'ok' as const,
    strong: `${PORTAL_COLEGIOS.length} colegios`,
    rest: ' con asistencia de julio sincronizada',
    time: 'HOY, 06:15',
  },
  ...(ELEV_PENDING[0]
    ? [
        {
          tone: 'error' as const,
          strong: `RBD ${ELEV_PENDING[0].col.rbd}`,
          rest: ` — ${ELEV_PENDING[0].cur.curso} sin registro de asistencia para julio`,
          time: 'HOY, 06:14',
        },
      ]
    : []),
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
