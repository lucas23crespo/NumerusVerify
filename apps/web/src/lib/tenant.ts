/**
 * The reading scope of a screen: which sostenedor, and which colegio inside it.
 *
 * Both areas carry the same two levels (CEO review, 2026-10-19):
 *
 *   · Portal Cliente — the sostenedor is FIXED (it is whose portal this is);
 *     the colegio is "RBD - Nombre" or "Todos los colegios (n)".
 *   · Consola — the sostenedor is chosen within the role's cartera, with
 *     "Toda mi cartera" as the default; then the colegio, as above.
 *
 * A caveat that matters: **the unit of tenancy is still an open decision**
 * (docs/30-decisiones-pendientes.md). The sostenedor tier here is a display
 * filter over demo fixtures, not a tenancy model, and certainly not a security
 * boundary — that is the JWT claim plus RLS (CLAUDE.md §2.7).
 */

import {
  type Colegio,
  colegioByRbd,
  colegiosOf,
  PORTAL_SOSTENEDOR_ID,
  sostenedorById,
} from './cartera';

export type AreaId = 'portal' | 'consola';

export type TenantScope = {
  /** `null` in the Consola means "Toda mi cartera". Never null in the Portal. */
  readonly sostenedorId: string | null;
  /** `null` means every colegio of the selected sostenedor (or cartera). */
  readonly rbd: string | null;
};

export function defaultScope(area: AreaId): TenantScope {
  return { sostenedorId: area === 'portal' ? PORTAL_SOSTENEDOR_ID : null, rbd: null };
}

/** The colegios a scope covers. */
export function scopedColegios(scope: TenantScope): readonly Colegio[] {
  const pool = colegiosOf(scope.sostenedorId);
  return scope.rbd ? pool.filter((col) => col.rbd === scope.rbd) : pool;
}

/** "25393 - Liceo San Andrés", the format every screen uses. */
export function colegioLabel(col: Pick<Colegio, 'rbd' | 'nombre'>): string {
  return `${col.rbd} - ${col.nombre}`;
}

/** The label for the colegio level of a scope. */
export function colegioScopeLabel(scope: TenantScope, area: AreaId): string {
  const col = scope.rbd ? colegioByRbd(scope.rbd) : undefined;
  if (col) return colegioLabel(col);
  const n = colegiosOf(scope.sostenedorId).length;
  return area === 'consola' && !scope.sostenedorId
    ? `Toda mi cartera (${n})`
    : `Todos los colegios (${n})`;
}

/** The label for the sostenedor level of a scope. */
export function sostenedorScopeLabel(scope: TenantScope): string {
  if (!scope.sostenedorId) return 'Toda mi cartera';
  return sostenedorById(scope.sostenedorId)?.nombre ?? 'Sostenedor';
}

export function serialiseScope(scope: TenantScope): string {
  return `${scope.sostenedorId ?? '*'}|${scope.rbd ?? '*'}`;
}

/**
 * Reads a stored scope back, rejecting anything that no longer matches the
 * fixtures — and, in the Portal, anything outside its own sostenedor. A stale
 * value must fall back to the default, never to someone else's colegio.
 */
export function parseScope(value: string | null, area: AreaId): TenantScope {
  const fallback = defaultScope(area);
  if (!value) return fallback;
  const [rawSost, rawRbd] = value.split('|');
  const sostenedorId =
    area === 'portal'
      ? PORTAL_SOSTENEDOR_ID
      : rawSost && rawSost !== '*' && sostenedorById(rawSost)
        ? rawSost
        : null;
  const rbd =
    rawRbd && rawRbd !== '*' && colegiosOf(sostenedorId).some((col) => col.rbd === rawRbd)
      ? rawRbd
      : null;
  return { sostenedorId, rbd };
}
