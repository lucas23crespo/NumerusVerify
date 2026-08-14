/**
 * Fixture data for the ficha de sostenedor.
 *
 * The mockup draws one client — Fundación Educacional Los Andes. Rather than
 * invent fichas for the other five rows of the cartera, the route serves this
 * one for `los-andes` and says plainly that the rest are not drawn yet. Making
 * up a health score and a payment history for a client the designer never drew
 * would put numbers on screen that nothing backs.
 */

import type { KpiStripEntry } from './subvenciones';

export const FICHA_CLIENT_ID = 'los-andes';

export const FICHA = {
  name: 'Fundación Educacional Los Andes',
  state: 'ACTIVO',
  subtitle: '4 establecimientos · Plan Multi Colegio',
  meta: [
    'RUT: 65.432.109-K',
    'Cliente desde: 15/03/2026',
    'Renovación: 15/03/2027 (218 días)',
    'Ejecutivo: María Paz González',
  ],
  chips: [
    { label: '4 Colegios', on: false },
    { label: '12 Usuarios', on: false },
    { label: 'ELEV Educación · Conectado', on: true },
    { label: 'Numerus Finanzas · Conectado', on: true },
    { label: 'Sin deuda', on: false },
  ],
  tabs: [
    'Resumen',
    'Colegios',
    'Suscripción',
    'Facturación',
    'Uso',
    'Usuarios',
    'Integraciones',
    'Historial',
  ],
};

export const FICHA_KPIS: readonly KpiStripEntry[] = [
  {
    value: '4',
    label: 'Colegios vinculados',
    note: '3 activos · 1 suspendido',
    tone: 'brand',
    accent: 'var(--color-series-1)',
  },
  {
    value: '6 UF',
    label: 'MRR mensual',
    note: '1,5 UF por colegio',
    tone: 'neutral',
    accent: 'var(--color-series-2)',
  },
  {
    value: '72 UF',
    label: 'ARR anual',
    note: 'Contractual',
    tone: 'neutral',
    accent: 'var(--color-series-5)',
  },
  {
    value: '100%',
    label: 'Pagos al día',
    note: 'Sin deuda',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
  {
    value: '92/100',
    label: 'Salud del cliente',
    note: 'Excelente',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
];

export const FICHA_STATUS = [
  { label: 'Suscripción', value: 'Activa', tone: 'ok' as const },
  { label: 'Facturación', value: 'Al día', tone: 'ok' as const },
  { label: 'Implementación', value: 'Completa', tone: 'ok' as const },
  { label: 'Integraciones', value: 'Operativas', tone: 'ok' as const },
  { label: 'Actividad', value: 'Alta', tone: 'ok' as const },
  { label: 'Renovación', value: '218 días', tone: 'neutral' as const },
];

export const FICHA_SCHOOLS = [
  {
    initials: 'SJ',
    name: 'Colegio San José',
    rbd: 'RBD 12345-6 · Santiago',
    state: 'ACTIVO',
    metric: '91,8%',
    delta: '↑ 1,2%',
    deltaTone: 'ok' as const,
  },
  {
    initials: 'SM',
    name: 'Colegio Santa María',
    rbd: 'RBD 23456-7 · Santiago',
    state: 'ACTIVO',
    metric: '89,4%',
    delta: '↓ 0,6%',
    deltaTone: 'error' as const,
  },
  {
    initials: 'LA',
    name: 'Colegio Los Andes',
    rbd: 'RBD 34567-8 · Puente Alto',
    state: 'IMPLEM.',
    metric: '78%',
    delta: 'Implementación',
    deltaTone: 'warning' as const,
  },
  {
    initials: 'CO',
    name: 'Colegio Cordillera',
    rbd: 'RBD 45678-9 · San Bernardo',
    state: 'SUSPENDIDO',
    metric: '—',
    delta: 'Desde 22/07/2026',
    deltaTone: 'neutral' as const,
  },
];

export const FICHA_HEALTH = {
  score: 92,
  verdict: 'Excelente',
  note: 'Sin riesgos relevantes detectados',
  bars: [
    { label: 'Uso de Verify', value: 96 },
    { label: 'Configuración', value: 100 },
    { label: 'Actividad de usuarios', value: 88 },
    { label: 'Estado de pagos', value: 100 },
  ],
};

export const FICHA_SUBSCRIPTION = [
  { label: 'Plan', value: 'Multi Colegio' },
  { label: 'Colegios contratados', value: '4' },
  { label: 'MRR / ARR contractual', value: '6 UF / 72 UF' },
  { label: 'Renovación automática', value: 'Sí' },
];

/** The wider Numerus suite: what this client already has, and what they do not. */
export const FICHA_ECOSYSTEM = {
  activeCount: 4,
  totalCount: 7,
  active: ['Numerus Verify', 'Numerus Finanzas', 'Numerus Remuneraciones', 'ELEV Educación'],
  opportunities: ['ELEV Recaudación', 'Firmalink', 'Zentime'],
};

export const FICHA_ATTENTION = [
  { title: 'Renovación en 26 días', note: '15/03/2027' },
  { title: '2 usuarios sin actividad >30 días', note: 'Revisar asignaciones' },
  { title: 'Colegio Cordillera suspendido', note: 'Motivo: Administrativo' },
];

export const FICHA_FINANCE = {
  facturado: '36 UF',
  pagado: '36 UF',
  pendiente: '0 UF',
  pendienteNote: 'Al día',
  nextDate: '15 septiembre 2026',
  nextAmount: '6 UF · 4 colegios',
};
