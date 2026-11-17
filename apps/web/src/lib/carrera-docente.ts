/**
 * Carrera Docente — the Sistema de Desarrollo Profesional Docente allowance,
 * one fixed amount per teacher according to their tramo.
 *
 * DEMO DATA, derived, not typed. The real input is each teacher's tramo in the
 * CPEIP's Registro Público Docente, which the prototype does not have (decision
 * D-05 and the official catalogue are still open). So the dotación of a colegio
 * is a pure function of its matrícula: one teacher in the system per
 * `ALUMNOS_POR_DOCENTE` students, spread over the tramos in the proportions the
 * approved mockup drew (14 · 54 · 14 · 3 · 1 of 86, plus 3 in tramificación).
 * Same matrícula, same dotación, always.
 *
 * The unit amounts are the mockup's pesos converted to UF at a flat
 * $39.000/UF (the mockup's pesos cannot be added to anything else in the app,
 * which is in UF). The extra factor for rural / high-priority schools the
 * mockup mentions is a legal rule that belongs to the catalogue; it is NOT
 * applied here.
 *
 * Money in dUF (tenths of a UF), as everywhere in the cartera.
 */

export const TRAMOS = [
  { key: 'acceso', label: 'Acceso', weight: 14, unitDuf: 54 },
  { key: 'temprano', label: 'Temprano', weight: 54, unitDuf: 105 },
  { key: 'avanzado', label: 'Avanzado', weight: 14, unitDuf: 251 },
  { key: 'expertoI', label: 'Experto I', weight: 3, unitDuf: 415 },
  { key: 'expertoII', label: 'Experto II', weight: 1, unitDuf: 538 },
] as const;

export type TramoKey = (typeof TRAMOS)[number]['key'];

/** Teachers still being placed in a tramo: estimated, never added to the total. */
const PROCESO_WEIGHT = 3;

/** Students per teacher in the system, for the demo. */
export const ALUMNOS_POR_DOCENTE = 25;

/** Tramos from which a teacher counts as "Avanzado o superior". */
const ADVANCED = new Set<TramoKey>(['avanzado', 'expertoI', 'expertoII']);

export type Dotacion = {
  /** Teachers per tramo. */
  readonly porTramo: Readonly<Record<TramoKey, number>>;
  /** Teachers whose tramo is still being decided. */
  readonly enProceso: number;
  /** Everyone in the system, including `enProceso`. */
  readonly docentes: number;
  /** Teachers at Avanzado or above. */
  readonly avanzados: number;
  /** Σ unit × teachers over the five tramos, dUF. Excludes `enProceso`. */
  readonly totalDuf: number;
  /** What `enProceso` would add at the Temprano amount, dUF — an estimate only. */
  readonly estimadoProcesoDuf: number;
};

/** Largest-remainder split of `n` over `weights`, so the parts always add up to `n`. */
function split(n: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((w) => (n * w) / sum);
  const parts = exact.map(Math.floor);
  let left = n - parts.reduce((a, b) => a + b, 0);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const { index } of order) {
    if (left <= 0) break;
    parts[index] = (parts[index] ?? 0) + 1;
    left -= 1;
  }
  return parts;
}

export function dotacionFor(matricula: number): Dotacion {
  const docentes = Math.round(matricula / ALUMNOS_POR_DOCENTE);
  const parts = split(docentes, [...TRAMOS.map((t) => t.weight), PROCESO_WEIGHT]);
  const porTramo = Object.fromEntries(TRAMOS.map((t, i) => [t.key, parts[i] ?? 0])) as Record<
    TramoKey,
    number
  >;
  const enProceso = parts[TRAMOS.length] ?? 0;
  const temprano = TRAMOS.find((t) => t.key === 'temprano')?.unitDuf ?? 0;
  return {
    porTramo,
    enProceso,
    docentes,
    avanzados: TRAMOS.filter((t) => ADVANCED.has(t.key)).reduce(
      (sum, t) => sum + porTramo[t.key],
      0,
    ),
    totalDuf: TRAMOS.reduce((sum, t) => sum + porTramo[t.key] * t.unitDuf, 0),
    estimadoProcesoDuf: enProceso * temprano,
  };
}

/** July Carrera Docente amount of a colegio, dUF. */
export function carreraDocenteDuf(matricula: number): number {
  return dotacionFor(matricula).totalDuf;
}

/** Adds up the dotación of several colegios (teachers and amounts are additive). */
export function sumDotaciones(list: readonly Dotacion[]): Dotacion {
  const porTramo = Object.fromEntries(
    TRAMOS.map((t) => [t.key, list.reduce((sum, d) => sum + d.porTramo[t.key], 0)]),
  ) as Record<TramoKey, number>;
  return {
    porTramo,
    enProceso: list.reduce((s, d) => s + d.enProceso, 0),
    docentes: list.reduce((s, d) => s + d.docentes, 0),
    avanzados: list.reduce((s, d) => s + d.avanzados, 0),
    totalDuf: list.reduce((s, d) => s + d.totalDuf, 0),
    estimadoProcesoDuf: list.reduce((s, d) => s + d.estimadoProcesoDuf, 0),
  };
}

/** The tramo with most teachers in a dotación — "Tramo predominante". */
export function tramoPredominante(d: Dotacion): string {
  const top = [...TRAMOS].sort((a, b) => d.porTramo[b.key] - d.porTramo[a.key])[0];
  return top?.label ?? '—';
}
