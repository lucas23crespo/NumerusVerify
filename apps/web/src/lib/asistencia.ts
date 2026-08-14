/**
 * Fixture data for the Asistencia screen.
 *
 * Transcribed from `numerus-verify-portal-asistencia.html`. Nothing here is
 * computed — see the header of `demo-data.ts` for why that matters.
 *
 * The mockup draws the Real and the SIGE tables as two independent `<table>`s
 * with the same five schools typed out twice. They are one list here: every row
 * carries both readings, so a row cannot exist in one table and be missing from
 * the other, and the `Dif.` column cannot disagree with the two numbers it sits
 * between. Duplicating the roster is exactly how the mockups' nine sidebars
 * drifted apart from each other.
 */

/** Where a reading came from. SIGE is not in this list on purpose — it is not a
 *  source the client can pick, it is the counterpart Verify is compared against. */
export type AttendanceSource = 'ELEV' | 'EXCEL' | 'MANUAL' | 'API';

export type AttendanceRow = {
  readonly colegio: string;
  readonly curso: string;
  readonly nivel: 'Básica' | 'Media';
  readonly matricula: number;
  readonly dias: number;
  readonly real: {
    readonly total: string;
    readonly pct: string;
    readonly fuente: AttendanceSource;
    readonly estado: 'VALIDADO' | 'INCOMPLETO';
  };
  readonly sige: {
    readonly total: string;
    readonly pct: string;
    readonly diff: string;
  };
  /** No reading yet — the row shows em-dashes and blocks closing the period. */
  readonly pendiente?: boolean;
};

export const ATTENDANCE_ROWS: readonly AttendanceRow[] = [
  {
    colegio: 'Colegio San José',
    curso: '7° Básico A',
    nivel: 'Básica',
    matricula: 38,
    dias: 21,
    real: { total: '742', pct: '93,0%', fuente: 'ELEV', estado: 'VALIDADO' },
    sige: { total: '734', pct: '92,0%', diff: '+1,0pp' },
  },
  {
    colegio: 'Colegio San José',
    curso: '8° Básico A',
    nivel: 'Básica',
    matricula: 35,
    dias: 21,
    real: { total: '690', pct: '93,9%', fuente: 'ELEV', estado: 'VALIDADO' },
    sige: { total: '686', pct: '93,3%', diff: '+0,6pp' },
  },
  {
    colegio: 'Colegio Santa María',
    curso: '1° Medio A',
    nivel: 'Media',
    matricula: 32,
    dias: 21,
    real: { total: '—', pct: 'Pendiente', fuente: 'MANUAL', estado: 'INCOMPLETO' },
    sige: { total: '—', pct: 'Pendiente', diff: '—' },
    pendiente: true,
  },
  {
    colegio: 'Colegio Santa María',
    curso: '2° Medio A',
    nivel: 'Media',
    matricula: 30,
    dias: 21,
    real: { total: '571', pct: '90,6%', fuente: 'EXCEL', estado: 'VALIDADO' },
    sige: { total: '560', pct: '88,9%', diff: '+1,7pp' },
  },
  {
    colegio: 'Colegio Los Andes',
    curso: '4° Básico B',
    nivel: 'Básica',
    matricula: 29,
    dias: 21,
    real: { total: '564', pct: '92,6%', fuente: 'ELEV', estado: 'VALIDADO' },
    sige: { total: '561', pct: '92,1%', diff: '+0,5pp' },
  },
];

/** What the mockup's footer claims the full set is. Stated, not faked: the five
 *  rows above are the ones the mockup drew, and pretending to hold 42 would be
 *  inventing 37 schools' attendance. */
export const ATTENDANCE_TOTAL_ROWS = 42;

export const ATTENDANCE_KPIS = [
  {
    value: '93,4%',
    label: 'Asistencia promedio',
    note: '+0,7pp vs mes anterior',
    tone: 'brand' as const,
    accent: 'var(--color-series-1)',
  },
  {
    value: '1.842',
    label: 'Matrícula total',
    note: '4 establecimientos',
    tone: 'neutral' as const,
    accent: 'var(--color-series-2)',
  },
  {
    value: '21',
    label: 'Días trabajados',
    note: 'Agosto 2026',
    tone: 'neutral' as const,
    accent: 'var(--color-series-6)',
  },
  {
    value: '7',
    label: 'Registros',
    note: 'Cargas del período',
    tone: 'neutral' as const,
    accent: 'var(--color-series-5)',
  },
  {
    value: '2',
    label: 'Estado del período',
    note: '2 colegios sin cerrar',
    tone: 'warning' as const,
    accent: 'var(--color-series-4)',
  },
];

/** The Real-vs-SIGE triptych above the tables. */
export const ATTENDANCE_COMPARE = {
  real: '93,4%',
  sige: '92,8%',
  diff: '+0,6 pp',
};

/** The row the drawer opens on. In the real product this is whatever the user
 *  clicked; here it is the row the mockup drew as selected. */
export const ATTENDANCE_SELECTED = {
  colegio: 'Colegio San José',
  curso: '7° Básico A',
  periodo: 'Agosto 2026',
  fuente: 'ELEV' as AttendanceSource,
  matricula: '38',
  dias: '21',
  acumulada: '742',
  pct: '93,0%',
  formula: '742 ÷ (38 × 21) — no editable manualmente',
  historial: [
    {
      strong: 'Sincronización ELEV',
      rest: ' — 742 asistencias cargadas',
      meta: 'Hoy 08:42 · Automático',
    },
  ],
};
