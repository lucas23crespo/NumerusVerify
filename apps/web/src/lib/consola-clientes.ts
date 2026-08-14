/**
 * Fixture data for the Clientes area of the Consola: Cartera Verify, the ficha
 * of a single sostenedor, and Suscripciones.
 *
 * Transcribed from the mockups; nothing is computed. The commercial figures
 * (MRR, ARR, churn) are the mockup's numbers — they are not derived from the
 * rows below and must not be read as a reconciliation of them.
 */

import type { KpiStripEntry } from './subvenciones';

/** One sostenedor in the cartera. `id` is the slug its ficha lives at. */
export type ClientRow = {
  readonly id: string;
  readonly initials: string;
  readonly name: string;
  readonly rut: string;
  readonly tipo: string;
  readonly colegios: string;
  readonly colegiosActivos: string;
  readonly plan: string;
  readonly tarifa: string;
  readonly estado: string;
  readonly pago: string;
  readonly pagoTone: 'ok' | 'error';
  readonly renovacion: string;
  readonly renovacionDias: string;
  readonly uso: 'Alto' | 'Medio' | 'Bajo' | 'Sin actividad';
  readonly mrr: string;
  readonly ejecutivo: string;
};

export const CARTERA_KPIS: readonly KpiStripEntry[] = [
  {
    value: '850',
    label: 'Colegios vinculados',
    note: 'Cartera total',
    tone: 'brand',
    accent: 'var(--color-series-1)',
  },
  {
    value: '126',
    label: 'Clientes Verify activos',
    note: 'Con licencia vigente',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
  {
    value: '94',
    label: 'Sostenedores únicos',
    note: 'Entidades distintas',
    tone: 'neutral',
    accent: 'var(--color-series-2)',
  },
  {
    value: '18',
    label: 'Licencias en prueba',
    note: 'En implementación',
    tone: 'neutral',
    accent: 'var(--color-series-5)',
  },
  {
    value: '22',
    label: 'Renovaciones próximas',
    note: 'Siguientes 90 días',
    tone: 'warning',
    accent: 'var(--color-series-4)',
  },
  {
    value: '11',
    label: 'Clientes con deuda',
    note: 'En mora',
    tone: 'error',
    accent: 'var(--color-state-error)',
  },
];

/** The commercial strip under the KPIs. */
export const CARTERA_METRICS = [
  { label: 'MRR Verify', value: '6.284 UF' },
  { label: 'ARR Verify', value: '75.408 UF' },
  { label: 'Ingreso proyectado 12m', value: '78.350 UF' },
  { label: 'Churn (12 meses)', value: '2,1%' },
  { label: 'Nuevos clientes (mes)', value: '7' },
  { label: 'Clientes perdidos (mes)', value: '2' },
];

export const CLIENT_ROWS: readonly ClientRow[] = [
  {
    id: 'los-andes',
    initials: 'FA',
    name: 'Fundación Educacional Los Andes',
    rut: 'RUT 65.432.100-9',
    tipo: 'Fundación',
    colegios: '4',
    colegiosActivos: '3 activos',
    plan: 'Multi Colegio',
    tarifa: '1,5 UF/colegio/mes',
    estado: 'ACTIVO',
    pago: 'Al día',
    pagoTone: 'ok',
    renovacion: '15/03/2027',
    renovacionDias: '218 días',
    uso: 'Alto',
    mrr: '6 UF',
    ejecutivo: 'María González',
  },
  {
    id: 'santa-maria',
    initials: 'CS',
    name: 'Corporación Educacional Santa María',
    rut: 'RUT 70.561.220-4',
    tipo: 'Corporación',
    colegios: '8',
    colegiosActivos: '7 activos',
    plan: 'Multi Colegio',
    tarifa: '1,4 UF/colegio/mes',
    estado: 'ACTIVO',
    pago: 'Al día',
    pagoTone: 'ok',
    renovacion: '10/02/2027',
    renovacionDias: '185 días',
    uso: 'Alto',
    mrr: '11,2 UF',
    ejecutivo: 'José Fernández',
  },
  {
    id: 'san-ignacio',
    initials: 'CS',
    name: 'Colegio San Ignacio Ltda.',
    rut: 'RUT 76.123.450-2',
    tipo: 'Soc. Educacional',
    colegios: '1',
    colegiosActivos: '1 activo',
    plan: 'Individual',
    tarifa: '2,0 UF/mes',
    estado: 'ACTIVO',
    pago: 'Al día',
    pagoTone: 'ok',
    renovacion: '20/04/2027',
    renovacionDias: '254 días',
    uso: 'Medio',
    mrr: '2 UF',
    ejecutivo: 'Camila Torres',
  },
  {
    id: 'cordillera',
    initials: 'FC',
    name: 'Fundación Cordillera',
    rut: 'RUT 65.998.772-1',
    tipo: 'Fundación',
    colegios: '3',
    colegiosActivos: '2 activos',
    plan: 'Multi Colegio',
    tarifa: '1,5 UF/colegio/mes',
    estado: 'EN IMPLEMENTACIÓN',
    pago: 'Al día',
    pagoTone: 'ok',
    renovacion: '12/01/2027',
    renovacionDias: '156 días',
    uso: 'Bajo',
    mrr: '4,5 UF',
    ejecutivo: 'María González',
  },
  {
    id: 'valle-del-sol',
    initials: 'CV',
    name: 'Colegio Valle del Sol',
    rut: 'RUT 77.889.331-8',
    tipo: 'Soc. Educacional',
    colegios: '1',
    colegiosActivos: '1 activo',
    plan: 'Individual',
    tarifa: '2,0 UF/mes',
    estado: 'ACTIVO',
    pago: 'Mora (18 días)',
    pagoTone: 'error',
    renovacion: '25/06/2027',
    renovacionDias: '320 días',
    uso: 'Medio',
    mrr: '2 UF',
    ejecutivo: 'José Fernández',
  },
  {
    id: 'futuro',
    initials: 'CF',
    name: 'Corporación Educacional Futuro',
    rut: 'RUT 70.223.114-6',
    tipo: 'Corporación',
    colegios: '5',
    colegiosActivos: '2 activos',
    plan: 'Multi Colegio',
    tarifa: '1,3 UF/colegio/mes',
    estado: 'SUSPENDIDO',
    pago: 'Mora (45 días)',
    pagoTone: 'error',
    renovacion: '—',
    renovacionDias: '',
    uso: 'Sin actividad',
    mrr: '0 UF',
    ejecutivo: 'Camila Torres',
  },
];

// --- Suscripciones ---------------------------------------------------------

export const SUSCRIPCIONES_KPIS: readonly KpiStripEntry[] = [
  {
    value: '126',
    label: 'Suscripciones activas',
    note: 'Con licencia vigente',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
  {
    value: '18',
    label: 'En implementación',
    note: 'Onboarding en curso',
    tone: 'neutral',
    accent: 'var(--color-series-5)',
  },
  {
    value: '22',
    label: 'Renovaciones próximas',
    note: 'Siguientes 90 días',
    tone: 'warning',
    accent: 'var(--color-series-4)',
  },
  {
    value: '7',
    label: 'Suspendidas',
    note: 'Servicio detenido',
    tone: 'error',
    accent: 'var(--color-state-error)',
  },
  {
    value: '4',
    label: 'Canceladas',
    note: 'Últimos 12 meses',
    tone: 'neutral',
    accent: 'var(--color-series-2)',
  },
  {
    value: '75.408 UF',
    label: 'ARR total',
    note: 'Ingreso anual recurrente',
    tone: 'brand',
    accent: 'var(--color-series-1)',
  },
];

export type SubscriptionRow = {
  readonly id: string;
  readonly name: string;
  readonly rut: string;
  readonly plan: string;
  readonly tarifa: string;
  readonly colegios: string;
  readonly licencias: string;
  readonly licenciasEstado: string;
  readonly estado: string;
  readonly vigencia: string;
  readonly renovacion: string;
  readonly renovacionDias: string;
  readonly mrr: string;
};

export const SUBSCRIPTION_ROWS: readonly SubscriptionRow[] = [
  {
    id: 'los-andes',
    name: 'Fundación Educacional Los Andes',
    rut: 'RUT 65.432.100-9',
    plan: 'Multi Colegio',
    tarifa: '1,5 UF/colegio/mes',
    colegios: '4 activos',
    licencias: '4/4',
    licenciasEstado: 'Asignadas',
    estado: 'ACTIVA',
    vigencia: '15/03/2026 a 15/03/2027',
    renovacion: '15/03/2027',
    renovacionDias: '218 días',
    mrr: '6 UF',
  },
  {
    id: 'santa-maria',
    name: 'Corporación Educacional Santa María',
    rut: 'RUT 70.561.220-4',
    plan: 'Multi Colegio',
    tarifa: '1,4 UF/colegio/mes',
    colegios: '7 activos',
    licencias: '8/8',
    licenciasEstado: 'Asignadas',
    estado: 'ACTIVA',
    vigencia: '10/02/2026 a 10/02/2027',
    renovacion: '10/02/2027',
    renovacionDias: '185 días',
    mrr: '11,2 UF',
  },
  {
    id: 'san-ignacio',
    name: 'Colegio San Ignacio Ltda.',
    rut: 'RUT 76.123.450-2',
    plan: 'Individual',
    tarifa: '2,0 UF/mes',
    colegios: '1 activo',
    licencias: '2/2',
    licenciasEstado: 'Asignadas',
    estado: 'ACTIVA',
    vigencia: '20/04/2026 a 20/04/2027',
    renovacion: '20/04/2027',
    renovacionDias: '254 días',
    mrr: '2 UF',
  },
  {
    id: 'cordillera',
    name: 'Fundación Cordillera',
    rut: 'RUT 65.998.772-1',
    plan: 'Multi Colegio',
    tarifa: '1,5 UF/colegio/mes',
    colegios: '2 activos',
    licencias: '4/6',
    licenciasEstado: 'Pendientes',
    estado: 'EN IMPLEM.',
    vigencia: '12/01/2026 a 12/01/2027',
    renovacion: '12/01/2027',
    renovacionDias: '156 días',
    mrr: '4,5 UF',
  },
  {
    id: 'valle-del-sol',
    name: 'Colegio Valle del Sol',
    rut: 'RUT 77.889.331-8',
    plan: 'Individual',
    tarifa: '2,0 UF/mes',
    colegios: '1 activo',
    licencias: '2/2',
    licenciasEstado: 'Asignadas',
    estado: 'ACTIVA',
    vigencia: '25/06/2026 a 25/06/2027',
    renovacion: '25/06/2027',
    renovacionDias: '320 días',
    mrr: '2 UF',
  },
  {
    id: 'futuro',
    name: 'Corporación Educacional Futuro',
    rut: 'RUT 70.223.114-6',
    plan: 'Multi Colegio',
    tarifa: '1,3 UF/colegio/mes',
    colegios: '2 activos',
    licencias: '2/10',
    licenciasEstado: 'Pendientes',
    estado: 'SUSPENDIDA',
    vigencia: '—',
    renovacion: '—',
    renovacionDias: '',
    mrr: '0 UF',
  },
];
