/**
 * The three versioned catalogues of Gobierno Normativo: Factores, Reglas and
 * Parámetros.
 *
 * They are one screen in the mockups — same KPI strip, same search-and-filter
 * toolbar, same table beside a detail drawer, same pagination footer, same
 * "Acciones rápidas" panel underneath. Only the columns and the rows differ.
 * So they are one `CatalogueScreen` shape here and three thin routes, the same
 * way SEP and PIE share `SubvencionScreenView`.
 *
 * Everything is transcribed from the mockups. NOTHING is computed, and in this
 * area that carries extra weight: the official USE / SEP / PIE / FICOM formula
 * catalogue does not exist yet, and building it is the blocking dependency for
 * the whole product. The factor values below are illustrative rows from a
 * drawing, not a legal reference — do not let them become one.
 */

import type { KpiStripEntry } from './subvenciones';

export type CatalogueRow = {
  readonly code: string;
  readonly name: string;
  /** Second line under the name, where the mockup runs one into the other. */
  readonly description?: string;
  /** The middle columns, between `Código`/`Nombre` and `Estado`. */
  readonly cells: readonly string[];
  readonly state: string;
};

export type CatalogueScreen = {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly breadcrumb: readonly string[];
  readonly kpis: readonly KpiStripEntry[];
  readonly searchPlaceholder: string;
  readonly filters: readonly string[];
  /** Sub-tabs above the table, where a screen holds more than one catalogue. */
  readonly tabs?: readonly string[];
  /** Routes for `tabs`, index for index, when each tab is its own page. */
  readonly tabHrefs?: readonly string[];
  readonly headers: readonly string[];
  /** Indices into `headers` that should be right-aligned. */
  readonly numericColumns: readonly number[];
  readonly rows: readonly CatalogueRow[];
  readonly totalRows: number;
  readonly totalPages: number;
  readonly drawer: {
    readonly code: string;
    readonly title: string;
    readonly state: string;
    readonly version: string;
    readonly tabs: readonly string[];
    readonly valuesLabel?: string;
    readonly values?: readonly { readonly label: string; readonly value: string }[];
    readonly rows: readonly { readonly label: string; readonly value: string }[];
    readonly primaryAction: string;
    readonly secondaryAction: string;
  };
  readonly quickActions: readonly { readonly label: string; readonly note: string }[];
};

const COVERAGE_KPI: KpiStripEntry = {
  value: '98%',
  label: 'Cobertura normativa',
  note: 'Catálogo íntegro',
  tone: 'ok',
  accent: 'var(--color-series-6)',
};

export const FACTORES_SCREEN: CatalogueScreen = {
  slug: 'factores',
  title: 'Factores Maestros',
  subtitle:
    'Catálogo versionado de factores utilizados por los motores de cálculo de Numerus Verify.',
  breadcrumb: ['Gobierno normativo', 'Factores'],
  kpis: [
    {
      value: '239',
      label: 'Factores totales',
      note: 'Normalizados',
      tone: 'brand',
      accent: 'var(--color-series-1)',
    },
    {
      value: '239',
      label: 'Vigentes',
      note: '100% del catálogo',
      tone: 'ok',
      accent: 'var(--color-series-6)',
    },
    {
      value: '3',
      label: 'Próximos cambios',
      note: 'En vigencia futura',
      tone: 'warning',
      accent: 'var(--color-series-4)',
    },
    {
      value: '0',
      label: 'Con error',
      note: 'Validación OK',
      tone: 'ok',
      accent: 'var(--color-series-6)',
    },
    {
      value: '1.248',
      label: 'Colegios impactados',
      note: 'Cobertura actual',
      tone: 'neutral',
      accent: 'var(--color-series-3)',
    },
    COVERAGE_KPI,
  ],
  searchPlaceholder: 'Buscar por código, glosa o descripción del factor…',
  filters: ['2026', 'Todos los tipos', 'Todos JEC', 'Todas subvenciones', 'Vigente'],
  headers: [
    'Código',
    'Descripción',
    'Tipo',
    'JEC',
    'Base (USE)',
    'Componentes legales',
    'Total (USE)',
    'Estado',
  ],
  numericColumns: [4, 6],
  rows: [
    {
      code: '110',
      name: 'Ed. Básica 1° a 6° JEC',
      cells: ['Básica', 'Sí', '3,42033', 'L19.933 · L19.464', '3,73210'],
      state: 'VIGENTE',
    },
    {
      code: '120',
      name: 'Ed. Básica 7° a 8° JEC',
      cells: ['Básica', 'Sí', '3,78281', 'L19.933 · L19.464', '4,09458'],
      state: 'VIGENTE',
    },
    {
      code: '130',
      name: 'Ed. Básica 1° a 6° No JEC',
      cells: ['Básica', 'No', '3,08944', 'L19.933', '3,40121'],
      state: 'VIGENTE',
    },
    {
      code: '210',
      name: 'Ed. Media HC JEC',
      cells: ['Media HC', 'Sí', '4,54470', 'L19.933 · L19.464 · Ref.Prev.', '5,42893'],
      state: 'VIGENTE',
    },
    {
      code: '310',
      name: 'Ed. Especial Diferencial',
      cells: ['Especial', '—', '5,07024', 'L19.933 · Ref.Prev.', '5,74960'],
      state: 'VIGENTE',
    },
  ],
  totalRows: 239,
  totalPages: 24,
  drawer: {
    code: '110',
    title: 'Ed. Básica 1° a 6° JEC',
    state: 'VIGENTE',
    version: 'Versión 2026.1',
    tabs: ['Resumen', 'Trazabilidad', 'Impacto', 'QA', 'Asignaciones'],
    valuesLabel: 'Valores del factor (USE)',
    values: [
      { label: 'Base', value: '3,42033' },
      { label: 'L.19.933', value: '0,31177' },
      { label: 'Total', value: '3,73210' },
    ],
    rows: [
      { label: 'Vigencia desde', value: '01/01/2026' },
      { label: 'Vigencia hasta', value: '31/12/2026' },
      { label: 'Fuente normativa', value: 'Ley 19.933' },
      { label: 'Motor', value: 'Subvenciones' },
      { label: 'Colegios impactados', value: '1.248' },
      { label: 'Última validación QA', value: 'Aprobada' },
    ],
    primaryAction: 'Modificar (nueva versión)',
    secondaryAction: 'Desactivar futuro',
  },
  quickActions: [
    { label: 'Comparar factores', note: 'Entre versiones' },
    { label: 'Ver impacto', note: 'Análisis de uso' },
    { label: 'Exportar catálogo', note: 'Excel / CSV' },
    { label: 'Asignaciones', note: 'Factores por motor' },
    { label: 'Validación masiva', note: 'QA integral' },
  ],
};

export const REGLAS_SCREEN: CatalogueScreen = {
  slug: 'reglas',
  title: 'Reglas Maestras',
  subtitle: 'Catálogo versionado de reglas que determinan la lógica de cálculo de Numerus Verify.',
  breadcrumb: ['Gobierno normativo', 'Reglas'],
  kpis: [
    {
      value: '12',
      label: 'Reglas de promedio',
      note: '100% vigentes',
      tone: 'brand',
      accent: 'var(--color-series-1)',
    },
    {
      value: '38',
      label: 'Reglas de negocio',
      note: '100% vigentes',
      tone: 'neutral',
      accent: 'var(--color-series-5)',
    },
    {
      value: '50',
      label: 'Total reglas',
      note: 'Catálogo completo',
      tone: 'neutral',
      accent: 'var(--color-series-2)',
    },
    {
      value: '3',
      label: 'Próximos cambios',
      note: 'En vigencia futura',
      tone: 'warning',
      accent: 'var(--color-series-4)',
    },
    {
      value: '0',
      label: 'Con error',
      note: 'Validación OK',
      tone: 'ok',
      accent: 'var(--color-series-6)',
    },
    COVERAGE_KPI,
  ],
  searchPlaceholder: 'Buscar por código, nombre o motor…',
  filters: ['2026', 'Todos los motores', 'Todas subvenciones', 'Vigente'],
  // The sidebar names these as two destinations; the mockup serves both from
  // this one screen with a tab between them. See `consola-navigation.ts`.
  tabs: ['Reglas de promedio (12)', 'Reglas de negocio (38)'],
  tabHrefs: ['/consola/normativo/reglas', '/consola/normativo/reglas/negocio'],
  headers: ['Código', 'Nombre de la regla', 'Tipo enseñanza', 'Subvención', 'Motor', 'Estado'],
  numericColumns: [],
  rows: [
    {
      code: 'REG-SUB-042',
      name: 'Educación Básica JEC',
      description: 'Selección de combinación de factores…',
      cells: ['Básica', 'Subvención Base', 'Motor Subvenciones'],
      state: 'VIGENTE',
    },
    {
      code: 'REG-SUB-043',
      name: 'Educación Básica No JEC',
      description: 'Selección de combinación de factores…',
      cells: ['Básica', 'Subvención Base', 'Motor Subvenciones'],
      state: 'VIGENTE',
    },
    {
      code: 'REG-SUB-044',
      name: 'Educación Media HC JEC',
      description: 'Selección de combinación de factores…',
      cells: ['Media HC', 'Subvención Base', 'Motor Subvenciones'],
      state: 'VIGENTE',
    },
    {
      code: 'REG-NEG-103',
      name: 'Tope 50% remuneraciones SEP',
      description: 'Validación del límite permitido…',
      cells: ['Todas', 'SEP', 'Motor Control SEP'],
      state: 'VIGENTE',
    },
    {
      code: 'REG-NEG-107',
      name: 'Depósitos a plazo SEP',
      description: 'Instrumento financiero permitido…',
      cells: ['Todas', 'SEP', 'Motor Control SEP'],
      state: 'VIGENTE',
    },
  ],
  totalRows: 50,
  totalPages: 5,
  drawer: {
    code: 'REG-SUB-042',
    title: 'Educación Básica JEC',
    state: 'VIGENTE',
    version: 'Versión 2026.1',
    tabs: ['Resumen', 'Lógica', 'Dependencias', 'QA', 'Historial'],
    rows: [
      { label: 'Vigencia desde', value: '01/01/2026' },
      { label: 'Tipo de enseñanza', value: 'Básica' },
      { label: 'Subvención', value: 'Subvención Base' },
      { label: 'Motor', value: 'Motor Subvenciones' },
      { label: 'Factores usados', value: '110 · 120' },
      { label: 'Última validación QA', value: 'Aprobada' },
    ],
    primaryAction: 'Modificar (nueva versión)',
    secondaryAction: 'Desactivar futuro',
  },
  quickActions: [
    { label: 'Comparar reglas', note: 'Entre versiones' },
    { label: 'Ver dependencias', note: 'Reglas y factores' },
    { label: 'Exportar catálogo', note: 'Excel / CSV' },
    { label: 'Cobertura QA', note: 'Reglas sin prueba' },
    { label: 'Validación masiva', note: 'QA integral' },
  ],
};

export const PARAMETROS_SCREEN: CatalogueScreen = {
  slug: 'parametros',
  title: 'Parámetros Maestros',
  subtitle:
    'Catálogo versionado de parámetros que gobiernan el comportamiento de los motores de cálculo.',
  breadcrumb: ['Gobierno normativo', 'Parámetros'],
  kpis: [
    {
      value: '56',
      label: 'Parámetros totales',
      note: 'Catálogo activo',
      tone: 'brand',
      accent: 'var(--color-series-1)',
    },
    {
      value: '56',
      label: 'Vigentes',
      note: '100% del catálogo',
      tone: 'ok',
      accent: 'var(--color-series-6)',
    },
    {
      value: '2',
      label: 'Próximos cambios',
      note: 'En vigencia futura',
      tone: 'warning',
      accent: 'var(--color-series-4)',
    },
    {
      value: '0',
      label: 'Con error',
      note: 'Validación OK',
      tone: 'ok',
      accent: 'var(--color-series-6)',
    },
    COVERAGE_KPI,
  ],
  searchPlaceholder: 'Buscar por código, nombre o categoría…',
  filters: ['2026', 'Todas las categorías', 'Todos los ámbitos', 'Vigente'],
  headers: ['Código', 'Nombre', 'Categoría', 'Tipo', 'Ámbito', 'Valor actual', 'Estado'],
  numericColumns: [5],
  rows: [
    {
      code: 'PAR-USE-01',
      name: 'Valor USE base mensual',
      description: 'Valor de la USE base.',
      cells: ['Financiero', 'Valor numérico', 'Nacional', '37.539,61 CLP'],
      state: 'VIGENTE',
    },
    {
      code: 'PAR-ZONA-01',
      name: 'Tabla de ruralidad',
      description: 'Clasificación de zonas para asignaciones.',
      cells: ['Geográfico', 'Tabla', 'Nacional', '4 rangos'],
      state: 'VIGENTE',
    },
    {
      code: 'PAR-JEC-01',
      name: 'Coeficiente JEC',
      description: 'Coeficiente por Jornada Escolar Completa.',
      cells: ['Asistencia', 'Porcentaje', 'Nacional', '1,30 %'],
      state: 'VIGENTE',
    },
    {
      code: 'PAR-SEP-01',
      name: '% mínimo remuneraciones SEP',
      description: 'Porcentaje mínimo de SEP en remuneraciones.',
      cells: ['SEP', 'Porcentaje', 'Nacional', '70 %'],
      state: 'VIGENTE',
    },
    {
      code: 'PAR-FICOM-01',
      name: 'Cobertura FICOM máx.',
      description: 'Porcentaje máximo financiado por FICOM.',
      cells: ['FICOM', 'Porcentaje', 'Nacional', '100 %'],
      state: 'VIGENTE',
    },
  ],
  totalRows: 56,
  totalPages: 6,
  drawer: {
    code: 'PAR-USE-01',
    title: 'Valor USE base mensual',
    state: 'VIGENTE',
    version: 'Versión 2026.1',
    tabs: ['Resumen', 'Trazabilidad', 'Impacto', 'QA', 'Historial'],
    valuesLabel: 'Valor vigente',
    values: [{ label: 'CLP', value: '37.539,61' }],
    rows: [
      { label: 'Vigencia desde', value: '01/05/2026' },
      { label: 'Categoría', value: 'Financiero' },
      { label: 'Tipo', value: 'Valor numérico' },
      { label: 'Ámbito', value: 'Nacional' },
      { label: 'Fuente normativa', value: 'Decreto USE 2026' },
      { label: 'Última validación QA', value: 'Aprobada' },
    ],
    primaryAction: 'Modificar (nueva versión)',
    secondaryAction: 'Desactivar futuro',
  },
  quickActions: [
    { label: 'Comparar parámetros', note: 'Entre versiones' },
    { label: 'Ver impacto', note: 'Análisis de uso' },
    { label: 'Exportar catálogo', note: 'Excel / CSV' },
    { label: 'Historial de valores', note: 'Serie temporal' },
    { label: 'Validación masiva', note: 'QA integral' },
  ],
};
