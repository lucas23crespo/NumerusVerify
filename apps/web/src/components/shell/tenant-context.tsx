'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  type AreaId,
  defaultScope,
  parseScope,
  serialiseScope,
  type TenantScope,
} from '@/lib/tenant';

type TenantContextValue = {
  readonly area: AreaId;
  readonly scope: TenantScope;
  readonly setScope: (scope: TenantScope) => void;
  /**
   * Filters to one colegio, or — called again with the same RBD — goes back to
   * the aggregate view. The table rows on both Homes use this (CEO review:
   * "un segundo clic vuelve a la vista agregada").
   */
  readonly toggleRbd: (rbd: string) => void;
};

const TenantContext = createContext<TenantContextValue | null>(null);

/**
 * Holds the reading scope for one area.
 *
 * Each area keeps its own stored scope, so choosing a colegio in the Consola
 * never leaks into the Portal and vice versa — the Portal's sostenedor is fixed
 * and `parseScope` refuses anything outside it.
 *
 * It lives in context rather than in the URL because the scope has to survive
 * every navigation, and a query parameter only survives links that remember to
 * carry it. It is deliberately NOT a security boundary: real isolation is the
 * JWT tenant claim plus RLS (CLAUDE.md §2.7).
 */
export function TenantProvider({ area, children }: { area: AreaId; children: ReactNode }) {
  const storageKey = `numerus-verify.scope.${area}`;
  // Starts at the default so server and first client render agree; the stored
  // value is applied after hydration.
  const [scope, setScopeState] = useState<TenantScope>(() => defaultScope(area));

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) setScopeState(parseScope(stored, area));
    } catch {
      // Private browsing, or storage disabled. The default scope is correct.
    }
  }, [area, storageKey]);

  const setScope = useCallback(
    (next: TenantScope) => {
      setScopeState(next);
      try {
        window.localStorage.setItem(storageKey, serialiseScope(next));
      } catch {
        // Selection still applies for this session; it just will not persist.
      }
    },
    [storageKey],
  );

  const toggleRbd = useCallback(
    (rbd: string) => setScope({ ...scope, rbd: scope.rbd === rbd ? null : rbd }),
    [scope, setScope],
  );

  return <TenantContext value={{ area, scope, setScope, toggleRbd }}>{children}</TenantContext>;
}

export function useTenantScope(): TenantContextValue {
  const value = useContext(TenantContext);
  if (!value) throw new Error('useTenantScope debe usarse dentro de <TenantProvider>');
  return value;
}
