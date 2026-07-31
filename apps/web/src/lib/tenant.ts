/**
 * The scopes the tenant switcher can select.
 *
 * A caveat that matters, and that the switcher is built around rather than
 * around-the-back-of: **the unit of tenancy is still an open decision**
 * (`docs/30-decisiones-pendientes.md` — establecimiento or sostenedor?).
 *
 * So this models the thing both candidate answers agree on: you are either
 * looking at everything you have access to, or at one establecimiento. No
 * sostenedor tier appears here, because naming a sostenedor would mean
 * inventing a legal entity that no mockup and no fixture contains — and the
 * moment the UI groups schools under invented holdings, it has quietly
 * answered the ADR. When the decision lands, a `sostenedor` variant is added
 * to `TenantScope` and the switcher grows a second tier; nothing else moves.
 *
 * The establecimientos are derived from existing fixtures for the same reason
 * the search index is: the roster is what the API will supply, not something
 * to make up here.
 */

import { RECENT_AUDITS, SIGE_PAYMENT_ORDERS, VALIDATION_ROWS } from './demo-data';

export type TenantScope =
  | { readonly kind: 'all' }
  | { readonly kind: 'establecimiento'; readonly rbd: string; readonly colegio: string };

export const ALL_SCOPE: TenantScope = { kind: 'all' };

/** Total establecimientos under the signed-in account, as drawn in `home.html`. */
export const TOTAL_ESTABLECIMIENTOS = 847;

export type EstablecimientoOption = {
  readonly rbd: string;
  readonly colegio: string;
};

/** Every establecimiento any fixture mentions, deduplicated by RBD. */
export const ESTABLECIMIENTOS: readonly EstablecimientoOption[] = (() => {
  const byRbd = new Map<string, EstablecimientoOption>();
  for (const row of [...RECENT_AUDITS, ...VALIDATION_ROWS, ...SIGE_PAYMENT_ORDERS]) {
    if (!byRbd.has(row.rbd)) byRbd.set(row.rbd, { rbd: row.rbd, colegio: row.colegio });
  }
  return [...byRbd.values()].sort((a, b) => a.colegio.localeCompare(b.colegio, 'es'));
})();

/** The label the switcher button shows for a scope. */
export function scopeLabel(scope: TenantScope): string {
  return scope.kind === 'all' ? 'Todos los colegios' : scope.colegio;
}

/** The mono second line: an RBD, or the count it stands for. */
export function scopeDetail(scope: TenantScope): string {
  return scope.kind === 'all' ? `${TOTAL_ESTABLECIMIENTOS} RBD` : `RBD ${scope.rbd}`;
}

/** True when `rbd` is inside the selected scope. */
export function scopeIncludes(scope: TenantScope, rbd: string): boolean {
  return scope.kind === 'all' || scope.rbd === rbd;
}

/** Serialised form used to persist the selection between sessions. */
export function serialiseScope(scope: TenantScope): string {
  return scope.kind === 'all' ? 'all' : scope.rbd;
}

export function parseScope(value: string | null): TenantScope {
  if (!value || value === 'all') return ALL_SCOPE;
  const match = ESTABLECIMIENTOS.find((option) => option.rbd === value);
  return match ? { kind: 'establecimiento', rbd: match.rbd, colegio: match.colegio } : ALL_SCOPE;
}
