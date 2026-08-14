/**
 * Fixture data for Versionado Normativo and QA y Validación.
 *
 * Transcribed from the mockups; nothing is computed. See `demo-data.ts`.
 */

import type { KpiStripEntry } from './subvenciones';

// --- Versionado ------------------------------------------------------------

export const VERSIONADO_KPIS: readonly KpiStripEntry[] = [
  {
    value: '18',
    label: 'Versiones totales',
    note: 'Historial completo',
    tone: 'brand',
    accent: 'var(--color-series-1)',
  },
  {
    value: '1',
    label: 'Versión vigente',
    note: 'v2026.1',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
  {
    value: '2',
    label: 'En desarrollo',
    note: 'Pendientes de publicar',
    tone: 'warning',
    accent: 'var(--color-series-4)',
  },
  {
    value: '0',
    label: 'Con conflictos',
    note: 'Sin bloqueos',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
];

export type VersionRow = {
  readonly code: string;
  readonly state: string;
  readonly vigencia: string;
  readonly tipo: string;
  /** Factores · reglas de promedio · reglas de negocio · parámetros. */
  readonly componentes: readonly [string, string, string, string];
  readonly impacto: string;
  readonly colegios: string;
  readonly publicadoPor: string;
};

export const VERSION_ROWS: readonly VersionRow[] = [
  {
    code: 'v2026.1',
    state: 'VIGENTE',
    vigencia: '01/01/2026 al 31/12/2026',
    tipo: 'Oficial',
    componentes: ['239', '12', '38', '56'],
    impacto: 'Bajo',
    colegios: '1.248 colegios',
    publicadoPor: 'María Paz G.',
  },
  {
    code: 'v2026.2',
    state: 'DESARROLLO',
    vigencia: '01/07/2026 al 31/12/2026',
    tipo: 'Actualización',
    componentes: ['241', '12', '40', '57'],
    impacto: 'Medio',
    colegios: '2.014 colegios',
    publicadoPor: 'José Fernández',
  },
  {
    code: 'v2026.0',
    state: 'APROBADA',
    vigencia: '01/01/2026 al 31/12/2026',
    tipo: 'Actualización',
    componentes: ['239', '12', '38', '56'],
    impacto: 'Bajo',
    colegios: '1.248 colegios',
    publicadoPor: 'María Paz G.',
  },
  {
    code: 'v2025.2',
    state: 'HISTÓRICA',
    vigencia: '01/07/2025 al 31/12/2025',
    tipo: 'Actualización',
    componentes: ['238', '12', '37', '55'],
    impacto: 'Medio',
    colegios: '1.106 colegios',
    publicadoPor: 'Camila Torres',
  },
  {
    code: 'v2025.1',
    state: 'HISTÓRICA',
    vigencia: '01/01/2025 al 30/06/2025',
    tipo: 'Oficial',
    componentes: ['236', '12', '37', '54'],
    impacto: 'Bajo',
    colegios: '1.092 colegios',
    publicadoPor: 'María Paz G.',
  },
];

/** The four component counts of the version currently in force. */
export const CURRENT_VERSION_COMPONENTS = [
  { label: 'Factores normativos', value: '239' },
  { label: 'Reglas de promedio', value: '12' },
  { label: 'Reglas de negocio', value: '38' },
  { label: 'Parámetros', value: '56' },
];

// --- QA y Validación -------------------------------------------------------

export const QA_KPIS: readonly KpiStripEntry[] = [
  {
    value: '126',
    label: 'Casos de prueba totales',
    note: 'Suite completa',
    tone: 'brand',
    accent: 'var(--color-series-1)',
  },
  {
    value: '118',
    label: 'Aprobados',
    note: '93,7% de la suite',
    tone: 'ok',
    accent: 'var(--color-series-6)',
  },
  {
    value: '6',
    label: 'En revisión',
    note: 'Pendientes de cierre',
    tone: 'warning',
    accent: 'var(--color-series-4)',
  },
];

export type QaRow = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly motor: string;
  readonly periodo: string;
  readonly esperado: string;
  readonly verify: string;
  readonly diff: string;
  readonly state: string;
};

export const QA_ROWS: readonly QaRow[] = [
  {
    id: 'QA-0001',
    name: 'Básica JEC – Promedio junio',
    description: 'Promedio mar-abr-may',
    motor: 'Asistencia',
    periodo: 'Jun 2026',
    esperado: '1.284,54 UF',
    verify: '1.284,54 UF',
    diff: '0,00',
    state: 'APROBADO',
  },
  {
    id: 'QA-0002',
    name: 'Media HC – Reliquidación',
    description: 'Promedio oficial',
    motor: 'Asistencia',
    periodo: 'Jun 2026',
    esperado: '856,21 UF',
    verify: '856,21 UF',
    diff: '0,00',
    state: 'APROBADO',
  },
  {
    id: 'QA-0004',
    name: 'SEP – % min. remuneraciones',
    description: 'Tope 70%',
    motor: 'Control SEP',
    periodo: 'Abr 2026',
    esperado: '70,00 %',
    verify: '70,12 %',
    diff: '+0,12',
    state: 'APROBADO',
  },
  {
    id: 'QA-0007',
    name: 'Pro-Retención – Asistencia',
    description: 'Activación beneficio',
    motor: 'Control Pro-Ret.',
    periodo: 'May 2026',
    esperado: '1,25 USE',
    verify: '1,25 USE',
    diff: '0,00',
    state: 'EN REVISIÓN',
  },
  {
    id: 'QA-0008',
    name: 'SNED – Ponderador grupos',
    description: '3 grupos',
    motor: 'Subvenciones',
    periodo: 'Mar 2026',
    esperado: '1,10',
    verify: '1,10',
    diff: '0,00',
    state: 'APROBADO',
  },
];

/** Test coverage per calculation engine — passed over total. */
export const QA_COVERAGE = [
  { label: 'Asistencia', passed: 32, total: 32 },
  { label: 'Subvenciones', passed: 49, total: 51 },
  { label: 'Control SEP', passed: 22, total: 24 },
  { label: 'Control FICOM', passed: 8, total: 8 },
  { label: 'Control Pro-Ret.', passed: 8, total: 9 },
  { label: 'Otros', passed: 7, total: 8 },
];

/** The case the drawer opens on. */
export const QA_SELECTED = {
  id: 'QA-0001',
  title: 'Básica JEC – Promedio junio',
  state: 'APROBADO',
  rows: [
    { label: 'Motor', value: 'Asistencia' },
    { label: 'Subvención', value: 'Subvención Base' },
    { label: 'Período', value: 'Junio 2026' },
    { label: 'Establecimiento', value: 'Colegio San José' },
    { label: 'Tipo enseñanza', value: 'Básica' },
    { label: 'JEC', value: 'Sí' },
  ],
  esperado: '1.284,54 UF',
  verify: '1.284,54 UF',
  diff: '0,00',
};
