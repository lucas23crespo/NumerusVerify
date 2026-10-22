/**
 * Demo fixtures the two Homes read besides the cartera itself: the
 * non-permanent contributions, reliquidaciones, upcoming deadlines and the
 * activity feeds.
 *
 * Every amount is integer tenths of UF (see `cartera.ts`). Payment months and
 * eligibility are DEMO values for the prototype: no legal rule about who
 * qualifies for SNED, Mantenimiento or Pro Retención, or when they are paid, is
 * encoded here (CLAUDE.md §6.3). The real values come from the versioned rules
 * catalogue once it exists.
 */

import type { ActivityRow } from '@/components/home/home-cards';

/** Non-permanent contributions — a category apart from the monthly subvención. */
export type Aporte = {
  readonly nombre: string;
  readonly mesPago: string;
  /** dUF per eligible colegio. A colegio missing here is not eligible. */
  readonly montos: Readonly<Record<string, number>>;
};

export const APORTES_NO_PERMANENTES: readonly Aporte[] = [
  {
    nombre: 'SNED',
    mesPago: 'Septiembre',
    montos: { '25393': 1_840, '18377': 2_120 },
  },
  {
    nombre: 'Mantenimiento',
    mesPago: 'Marzo',
    montos: { '25393': 960, '18204': 780, '18377': 1_040, '18412': 610 },
  },
  {
    nombre: 'Pro Retención',
    mesPago: 'Diciembre',
    montos: { '25393': 1_220, '18204': 940, '18412': 870 },
  },
];

/** Reliquidaciones — their own category, never mixed into the monthly figure. */
export type Reliquidacion = {
  readonly nombre: string;
  readonly mes: string;
  /** Which regime it applies to; `null` applies to every colegio. */
  readonly soloRegimen: 'ficom' | null;
  /** dUF per colegio, signed: negative is money returned to the State. */
  readonly montos: Readonly<Record<string, number>>;
};

export const RELIQUIDACIONES: readonly Reliquidacion[] = [
  {
    nombre: 'Reliquidación FICOM',
    mes: 'Marzo',
    soloRegimen: 'ficom',
    montos: { '18377': -1_380 },
  },
  {
    nombre: 'Reliquidación anual',
    mes: 'Junio',
    soloRegimen: null,
    montos: { '25393': 2_140, '18204': -620, '18377': 1_310, '18412': 890 },
  },
];

/** Upcoming deadlines for the sostenedor. `rbd: null` applies to all its colegios. */
export type Vencimiento = {
  readonly titulo: string;
  readonly fecha: string;
  readonly rbd: string | null;
};

export const VENCIMIENTOS: readonly Vencimiento[] = [
  { titulo: 'Declaración de asistencia de julio', fecha: '5 ago', rbd: null },
  { titulo: 'Respaldo de matrícula PIE', fecha: '12 ago', rbd: '18204' },
];

/** What the sostenedor sees in "Novedades". Portal language only. */
export const NOVEDADES: readonly (ActivityRow & { rbd: string | null })[] = [
  {
    tone: 'crit',
    strong: 'Diferencia de pago detectada',
    rest: ' · RBD 18377',
    detail: 'Hace 2 h · Colegio Andes Norte · FICOM',
    rbd: '18377',
  },
  {
    tone: 'brand',
    strong: 'Liquidación de julio disponible',
    detail: 'Ayer · MINEDUC · todos los colegios',
    rbd: null,
  },
  {
    tone: 'violet',
    strong: 'Asistencia SIGE actualizada',
    rest: ' · RBD 18204',
    detail: 'Hace 2 días · Colegio Los Aromos',
    rbd: '18204',
  },
];

/** What the Numerus team sees in "Actividad reciente". */
export const ACTIVIDAD_EQUIPO: readonly (ActivityRow & { rbd: string | null })[] = [
  {
    tone: 'crit',
    strong: 'Discrepancia crítica',
    rest: ' · RBD 30112',
    detail: 'Hace 12 min · Escuela Cordillera · SEP',
    rbd: '30112',
  },
  {
    tone: 'brand',
    strong: 'Colegios clasificados dentro de tolerancia',
    detail: 'Hace 1 h · Pendientes de aprobación',
    rbd: null,
  },
  {
    tone: 'violet',
    strong: 'Revisión manual asignada',
    rest: ' · RBD 18204',
    detail: 'Hace 3 h · Colegio Los Aromos',
    rbd: '18204',
  },
  {
    tone: 'ok',
    strong: 'Conciliación aprobada',
    rest: ' · RBD 27650',
    detail: 'Ayer · Colegio Nueva Alianza · firmada por un Auditor',
    rbd: '27650',
  },
];
