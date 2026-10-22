/**
 * The demo cartera both Homes and the scope selector read from.
 *
 * WHY A SEPARATE MODULE. The CEO's review (2026-10-19) asks that every total on
 * a screen add up to the parts beside it — 184,3 mil UF = SEP + PIE + FICOM,
 * 847 = 708 + 127 + 12 — and that picking one colegio recalculates the whole
 * screen with the colegios summing to the aggregate. Hand-typed totals cannot
 * promise that; totals DERIVED from per-colegio rows can. So every aggregate
 * below is a sum over `COLEGIOS`, never a literal.
 *
 * MONEY. Amounts are integer TENTHS OF UF (`dUF`: 12.345 dUF = 1.234,5 UF).
 * Integer addition is exact in a JS number up to 2^53, so no figure here ever
 * goes through binary floating point (CLAUDE.md §6.2). Formatting to "1.234,5"
 * happens only at the edge, in `formatUf`.
 *
 * NOT A CALCULATION. Every per-colegio amount is a fixture. Nothing in this
 * file applies a USE factor, a SEP tramo or any legal formula — that catalogue
 * does not exist yet (CLAUDE.md §6.3). The monthly series is the July fixture
 * scaled by a fixed demo profile, which is a way of drawing six bars, not a
 * model of how subvenciones evolve.
 *
 * TENANCY. Grouping colegios under sostenedores here is a DISPLAY choice for the
 * prototype; it does not settle the open ADR on the unit of tenancy
 * (docs/30-decisiones-pendientes.md).
 */

import { CLIENT_ROWS } from './consola-clientes';

// --- period -----------------------------------------------------------------

export const MONTHS = ['Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'] as const;
export const CURRENT_MONTH = MONTHS.length - 1;
export const PERIOD_LABEL = 'julio 2026';
export const PREVIOUS_PERIOD_LABEL = 'junio';

/**
 * The demo profile that turns a July fixture into six months, in thousandths.
 * Integer arithmetic, rounded per colegio and per component, so a month's
 * total is still exactly the sum of what each colegio shows for that month.
 */
const MONTH_PROFILE = [912, 938, 955, 971, 986, 1000] as const;

/**
 * Below this absolute difference (calculated − paid) a colegio is classified
 * inside tolerance. A demo value: the real tolerance is configurable, versioned
 * and recorded in the audit log (CLAUDE.md §4 "Tolerancia").
 */
export const TOLERANCE_DUF = 50;

/** From this absolute difference up, a discrepancy is shown as critical. */
export const CRITICAL_DUF = 2_000;

// --- shapes -----------------------------------------------------------------

export type Regimen = 'gratuidad' | 'ficom';

/** The human side of an audit: only set for colegios inside tolerance. */
type Review = 'aprobada' | 'pendiente' | 'en_revision' | 'sin_auditar';

export type AuditState =
  | 'aprobada'
  | 'pendiente_aprobacion'
  | 'en_revision'
  | 'discrepancia'
  | 'sin_auditar';

export type Severity = 'critica' | 'moderada';

/** One month of financing for one colegio, in dUF. `ficomDescuento` is stored positive. */
export type Components = {
  readonly base: number;
  readonly sepPrioritarios: number;
  readonly sepPreferentes: number;
  readonly sepConcentracion: number;
  readonly pie: number;
  readonly gratuidad: number;
  readonly ficomAporte: number;
  readonly ficomDescuento: number;
};

export type Colegio = {
  readonly rbd: string;
  readonly nombre: string;
  readonly comuna: string;
  readonly sostenedorId: string;
  readonly regimen: Regimen;
  /** July, in dUF. */
  readonly julio: Components;
  /** Calculated − paid for July, in dUF. Positive: the State paid less than calculated. */
  readonly diferencia: number;
  /** Which component the difference sits in, for the "mayor diferencia" card. */
  readonly diferenciaEn: 'SEP' | 'PIE' | 'Base' | 'Gratuidad' | 'FICOM';
  /** Days the difference has been open. */
  readonly diasAbierta: number;
  readonly review: Review;
  /** Attendance, in tenths of a percent (912 = 91,2 %). Two sources, never merged. */
  readonly asistenciaReal: number;
  readonly asistenciaSige: number;
  /** Projected attendance at year close, tenths of a percent. */
  readonly proyeccionCierre: number;
};

export type Sostenedor = {
  readonly id: string;
  readonly nombre: string;
  readonly rut: string;
};

// --- fixtures ---------------------------------------------------------------

/** Compact constructor: keeps the table below one colegio per line. */
function c(
  rbd: string,
  nombre: string,
  comuna: string,
  sostenedorId: string,
  regimen: Regimen,
  // base, sepPrio, sepPref, sepConc, pie, gratuidad, ficomAporte, ficomDescuento
  amounts: readonly [number, number, number, number, number, number, number, number],
  diferencia: number,
  diferenciaEn: Colegio['diferenciaEn'],
  diasAbierta: number,
  review: Review,
  asistencia: readonly [number, number, number],
): Colegio {
  const [
    base,
    sepPrioritarios,
    sepPreferentes,
    sepConcentracion,
    pie,
    gratuidad,
    ficomAporte,
    ficomDescuento,
  ] = amounts;
  return {
    rbd,
    nombre,
    comuna,
    sostenedorId,
    regimen,
    julio: {
      base,
      sepPrioritarios,
      sepPreferentes,
      sepConcentracion,
      pie,
      gratuidad,
      ficomAporte,
      ficomDescuento,
    },
    diferencia,
    diferenciaEn,
    diasAbierta,
    review,
    asistenciaReal: asistencia[0],
    asistenciaSige: asistencia[1],
    proyeccionCierre: asistencia[2],
  };
}

/*
 * Regimen rules the fixtures respect (from the CEO review, not from a formula):
 *   · a FICOM colegio has no Gratuidad and no SEP preferentes ("No elegible");
 *   · a Gratuidad colegio has no FICOM.
 * `diferencia` is the only thing that decides discrepancy vs. tolerance.
 */
export const COLEGIOS: readonly Colegio[] = [
  // Fundación Educacional Los Andes — the Portal's sostenedor in the demo.
  c(
    '25393',
    'Liceo San Andrés',
    'Santiago',
    'los-andes',
    'gratuidad',
    [6420, 1880, 640, 520, 910, 1240, 0, 0],
    12,
    'SEP',
    0,
    'aprobada',
    [918, 912, 921],
  ),
  c(
    '18204',
    'Colegio Los Aromos',
    'Santiago',
    'los-andes',
    'gratuidad',
    [5180, 1460, 420, 380, 760, 980, 0, 0],
    38,
    'PIE',
    0,
    'en_revision',
    [903, 884, 909],
  ),
  c(
    '18377',
    'Colegio Andes Norte',
    'Puente Alto',
    'los-andes',
    'ficom',
    [7340, 1120, 0, 300, 640, 0, 1650, 980],
    1_284,
    'FICOM',
    9,
    'pendiente',
    [931, 929, 934],
  ),
  c(
    '18412',
    'Escuela Los Andes Sur',
    'San Bernardo',
    'los-andes',
    'gratuidad',
    [3960, 1310, 380, 410, 520, 760, 0, 0],
    0,
    'SEP',
    0,
    'sin_auditar',
    [889, 891, 894],
  ),

  // Corporación Educacional Santa María
  c(
    '27650',
    'Colegio Nueva Alianza',
    'Maipú',
    'santa-maria',
    'gratuidad',
    [6110, 1720, 560, 490, 880, 1130, 0, 0],
    21,
    'Base',
    0,
    'aprobada',
    [925, 922, 927],
  ),
  c(
    '27681',
    'Colegio Santa María de Maipú',
    'Maipú',
    'santa-maria',
    'gratuidad',
    [5640, 1590, 470, 450, 810, 1050, 0, 0],
    9,
    'SEP',
    0,
    'aprobada',
    [914, 913, 918],
  ),
  c(
    '27702',
    'Liceo Santa María',
    'Cerrillos',
    'santa-maria',
    'gratuidad',
    [7020, 2050, 690, 600, 1020, 1310, 0, 0],
    2_412,
    'SEP',
    21,
    'pendiente',
    [897, 879, 901],
  ),
  c(
    '27719',
    'Escuela Santa María Básica',
    'Cerrillos',
    'santa-maria',
    'gratuidad',
    [4280, 1390, 410, 440, 610, 830, 0, 0],
    17,
    'PIE',
    0,
    'pendiente',
    [908, 905, 911],
  ),
  c(
    '27733',
    'Colegio María Auxiliadora',
    'Estación Central',
    'santa-maria',
    'ficom',
    [6880, 980, 0, 260, 590, 0, 1420, 860],
    44,
    'FICOM',
    0,
    'aprobada',
    [936, 934, 938],
  ),
  c(
    '27748',
    'Colegio Santa Teresa',
    'Pudahuel',
    'santa-maria',
    'gratuidad',
    [5320, 1510, 450, 430, 740, 990, 0, 0],
    386,
    'PIE',
    6,
    'pendiente',
    [902, 896, 905],
  ),
  c(
    '27756',
    'Liceo Técnico Santa María',
    'Pudahuel',
    'santa-maria',
    'gratuidad',
    [6750, 1980, 620, 570, 960, 1260, 0, 0],
    26,
    'Base',
    0,
    'en_revision',
    [881, 878, 886],
  ),
  c(
    '27761',
    'Escuela Rural Santa María',
    'Lampa',
    'santa-maria',
    'gratuidad',
    [2140, 820, 230, 270, 330, 450, 0, 0],
    0,
    'SEP',
    0,
    'sin_auditar',
    [872, 870, 876],
  ),

  // Colegio San Ignacio Ltda.
  c(
    '21045',
    'Colegio San Ignacio',
    'Providencia',
    'san-ignacio',
    'ficom',
    [8120, 760, 0, 180, 520, 0, 2240, 1310],
    33,
    'FICOM',
    0,
    'aprobada',
    [944, 941, 946],
  ),

  // Fundación Cordillera
  c(
    '30112',
    'Escuela Cordillera',
    'La Florida',
    'cordillera',
    'gratuidad',
    [5960, 2140, 720, 640, 870, 1180, 0, 0],
    4_128,
    'SEP',
    18,
    'pendiente',
    [893, 871, 897],
  ),
  c(
    '30127',
    'Liceo Cordillera',
    'La Florida',
    'cordillera',
    'gratuidad',
    [6330, 1870, 590, 520, 900, 1210, 0, 0],
    29,
    'PIE',
    0,
    'aprobada',
    [911, 909, 914],
  ),
  c(
    '30139',
    'Colegio Precordillera',
    'Puente Alto',
    'cordillera',
    'gratuidad',
    [4710, 1620, 480, 470, 690, 920, 0, 0],
    512,
    'Gratuidad',
    4,
    'pendiente',
    [899, 894, 903],
  ),

  // Colegio Valle del Sol
  c(
    '22310',
    'Colegio Valle del Sol',
    'Peñalolén',
    'valle-del-sol',
    'ficom',
    [7460, 1040, 0, 280, 610, 0, 1880, 1120],
    14,
    'FICOM',
    0,
    'pendiente',
    [928, 927, 931],
  ),

  // Corporación Educacional Futuro
  c(
    '19887',
    'Instituto del Valle',
    'Quilicura',
    'futuro',
    'gratuidad',
    [5870, 1690, 540, 480, 830, 1100, 0, 0],
    31,
    'SEP',
    0,
    'aprobada',
    [916, 915, 919],
  ),
  c(
    '19902',
    'Colegio Futuro Norte',
    'Quilicura',
    'futuro',
    'gratuidad',
    [4930, 1540, 460, 450, 720, 940, 0, 0],
    1_876,
    'PIE',
    12,
    'pendiente',
    [887, 874, 892],
  ),
  c(
    '19915',
    'Escuela Futuro',
    'Renca',
    'futuro',
    'gratuidad',
    [3820, 1280, 360, 400, 560, 730, 0, 0],
    8,
    'Base',
    0,
    'en_revision',
    [905, 903, 908],
  ),
  c(
    '19928',
    'Liceo Futuro Técnico',
    'Renca',
    'futuro',
    'gratuidad',
    [6240, 1830, 580, 530, 890, 1190, 0, 0],
    0,
    'SEP',
    0,
    'sin_auditar',
    [878, 876, 883],
  ),
  c(
    '19934',
    'Colegio Futuro Sur',
    'Cerro Navia',
    'futuro',
    'ficom',
    [6590, 940, 0, 250, 570, 0, 1360, 830],
    22,
    'FICOM',
    0,
    'aprobada',
    [921, 919, 924],
  ),
];

/** The sostenedores of the demo cartera, taken from the Cartera Verify fixtures. */
export const SOSTENEDORES: readonly Sostenedor[] = CLIENT_ROWS.map((row) => ({
  id: row.id,
  nombre: row.name,
  rut: row.rut.replace(/^RUT\s+/, ''),
}));

/** Whose Portal the demo shows. */
export const PORTAL_SOSTENEDOR_ID = 'los-andes';

export function sostenedorById(id: string): Sostenedor | undefined {
  return SOSTENEDORES.find((s) => s.id === id);
}

export function colegiosOf(sostenedorId: string | null): readonly Colegio[] {
  return sostenedorId ? COLEGIOS.filter((col) => col.sostenedorId === sostenedorId) : COLEGIOS;
}

export function colegioByRbd(rbd: string): Colegio | undefined {
  return COLEGIOS.find((col) => col.rbd === rbd);
}

// --- derivations --------------------------------------------------------------

export function sepTotal(x: Components): number {
  return x.sepPrioritarios + x.sepPreferentes + x.sepConcentracion;
}

export function ficomNeto(x: Components): number {
  return x.ficomAporte - x.ficomDescuento;
}

/** Base + SEP + PIE + Gratuidad + FICOM neto. */
export function totalOf(x: Components): number {
  return x.base + sepTotal(x) + x.pie + x.gratuidad + ficomNeto(x);
}

/** One colegio's components for a month, scaled from the July fixture. */
export function componentsFor(col: Colegio, month: number): Components {
  const f = MONTH_PROFILE[month] ?? 1000;
  const s = (v: number) => Math.round((v * f) / 1000);
  const j = col.julio;
  return {
    base: s(j.base),
    sepPrioritarios: s(j.sepPrioritarios),
    sepPreferentes: s(j.sepPreferentes),
    sepConcentracion: s(j.sepConcentracion),
    pie: s(j.pie),
    gratuidad: s(j.gratuidad),
    ficomAporte: s(j.ficomAporte),
    ficomDescuento: s(j.ficomDescuento),
  };
}

const ZERO: Components = {
  base: 0,
  sepPrioritarios: 0,
  sepPreferentes: 0,
  sepConcentracion: 0,
  pie: 0,
  gratuidad: 0,
  ficomAporte: 0,
  ficomDescuento: 0,
};

export function sumComponents(list: readonly Components[]): Components {
  return list.reduce<Components>(
    (acc, x) => ({
      base: acc.base + x.base,
      sepPrioritarios: acc.sepPrioritarios + x.sepPrioritarios,
      sepPreferentes: acc.sepPreferentes + x.sepPreferentes,
      sepConcentracion: acc.sepConcentracion + x.sepConcentracion,
      pie: acc.pie + x.pie,
      gratuidad: acc.gratuidad + x.gratuidad,
      ficomAporte: acc.ficomAporte + x.ficomAporte,
      ficomDescuento: acc.ficomDescuento + x.ficomDescuento,
    }),
    ZERO,
  );
}

/** The five chart components for each month, summed over `colegios`. */
export function monthlySeries(colegios: readonly Colegio[]): Components[] {
  return MONTHS.map((_, m) => sumComponents(colegios.map((col) => componentsFor(col, m))));
}

/** Calculated July total for a colegio. */
export function calculadoJulio(col: Colegio): number {
  return totalOf(col.julio);
}

/** What the State paid in July — calculated minus the recorded difference. */
export function pagadoJulio(col: Colegio): number {
  return calculadoJulio(col) - col.diferencia;
}

export function auditState(col: Colegio): AuditState {
  if (col.review === 'sin_auditar') return 'sin_auditar';
  if (Math.abs(col.diferencia) > TOLERANCE_DUF) return 'discrepancia';
  if (col.review === 'aprobada') return 'aprobada';
  if (col.review === 'pendiente') return 'pendiente_aprobacion';
  return 'en_revision';
}

export function severityOf(col: Colegio): Severity | null {
  if (auditState(col) !== 'discrepancia') return null;
  return Math.abs(col.diferencia) >= CRITICAL_DUF ? 'critica' : 'moderada';
}

/** Attendance gap between the two sources, tenths of a point (never negative). */
export function attendanceGap(col: Colegio): number {
  return Math.abs(col.asistenciaReal - col.asistenciaSige);
}

/** A gap from this size up is worth flagging, tenths of a point. Demo threshold. */
export const ATTENDANCE_GAP_ALERT = 15;

export type AuditSummary = {
  readonly total: number;
  readonly auditados: number;
  readonly aprobadas: number;
  readonly pendientes: number;
  readonly enRevision: number;
  readonly discrepancias: number;
  readonly criticas: number;
  readonly moderadas: number;
  /** Sum of |calculated − paid| over the open discrepancies, dUF. */
  readonly montoEnEvaluacion: number;
};

export function auditSummary(colegios: readonly Colegio[]): AuditSummary {
  let aprobadas = 0;
  let pendientes = 0;
  let enRevision = 0;
  let criticas = 0;
  let moderadas = 0;
  let sinAuditar = 0;
  let montoEnEvaluacion = 0;
  for (const col of colegios) {
    const state = auditState(col);
    if (state === 'aprobada') aprobadas += 1;
    else if (state === 'pendiente_aprobacion') pendientes += 1;
    else if (state === 'en_revision') enRevision += 1;
    else if (state === 'sin_auditar') sinAuditar += 1;
    else {
      montoEnEvaluacion += Math.abs(col.diferencia);
      if (severityOf(col) === 'critica') criticas += 1;
      else moderadas += 1;
    }
  }
  return {
    total: colegios.length,
    auditados: colegios.length - sinAuditar,
    aprobadas,
    pendientes,
    enRevision,
    discrepancias: criticas + moderadas,
    criticas,
    moderadas,
    montoEnEvaluacion,
  };
}

/** The open discrepancy with the largest absolute difference, if any. */
export function largestDiscrepancy(colegios: readonly Colegio[]): Colegio | null {
  let best: Colegio | null = null;
  for (const col of colegios) {
    if (auditState(col) !== 'discrepancia') continue;
    if (!best || Math.abs(col.diferencia) > Math.abs(best.diferencia)) best = col;
  }
  return best;
}

/**
 * Share of the July payment that matches the calculation, in tenths of a
 * percent: (paid − Σ|difference|) / paid, over audited colegios. Integer
 * division, rounded half up — a display ratio, not a monetary amount.
 */
export function coincidencePermille(colegios: readonly Colegio[]): number {
  let paid = 0;
  let gap = 0;
  for (const col of colegios) {
    if (auditState(col) === 'sin_auditar') continue;
    paid += pagadoJulio(col);
    gap += Math.abs(col.diferencia);
  }
  if (paid <= 0) return 0;
  return Math.round(((paid - gap) * 1000) / paid);
}

/** Σ (calculated − paid) over audited colegios, dUF, signed. */
export function netDifference(colegios: readonly Colegio[]): number {
  return colegios
    .filter((col) => auditState(col) !== 'sin_auditar')
    .reduce((acc, col) => acc + col.diferencia, 0);
}

/** Simple mean of a tenths-of-a-percent field, rounded. */
export function meanPermille(colegios: readonly Colegio[], pick: (col: Colegio) => number): number {
  if (colegios.length === 0) return 0;
  return Math.round(colegios.reduce((acc, col) => acc + pick(col), 0) / colegios.length);
}

// --- formatting (the only place a dUF becomes text) ----------------------------

const GROUP = /\B(?=(\d{3})+(?!\d))/g;

/** 12345 dUF → "1.234,5". Always one decimal; sign kept. */
export function formatUf(duf: number, { sign = false }: { sign?: boolean } = {}): string {
  const negative = duf < 0;
  const abs = Math.abs(duf);
  const whole = Math.floor(abs / 10)
    .toString()
    .replace(GROUP, '.');
  const text = `${whole},${abs % 10}`;
  if (negative) return `−${text}`;
  return sign && duf > 0 ? `+${text}` : text;
}

/** 12345 dUF → "1,2" (thousands of UF, one decimal) for axis labels and totals. */
export function formatMilUf(duf: number): string {
  // dUF / 10 = UF; UF / 1000 = mil UF; keep one decimal → round(duf / 1000).
  const tenths = Math.round(duf / 1000);
  const whole = Math.floor(Math.abs(tenths) / 10)
    .toString()
    .replace(GROUP, '.');
  return `${tenths < 0 ? '−' : ''}${whole},${Math.abs(tenths) % 10}`;
}

/** 912 → "91,2". */
export function formatPermille(value: number): string {
  return `${Math.floor(value / 10)},${Math.abs(value) % 10}`;
}

/** Percentage change between two dUF amounts, tenths of a percent, rounded. */
export function changePermille(previous: number, current: number): number {
  if (previous === 0) return 0;
  return Math.round(((current - previous) * 1000) / previous);
}
