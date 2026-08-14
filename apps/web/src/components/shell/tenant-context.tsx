'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { ALL_SCOPE, parseScope, serialiseScope, type TenantScope } from '@/lib/tenant';

const STORAGE_KEY = 'numerus-verify.scope';

type TenantContextValue = {
  readonly scope: TenantScope;
  readonly setScope: (scope: TenantScope) => void;
};

const TenantContext = createContext<TenantContextValue | null>(null);

/**
 * Holds the selected tenant scope for the whole shell.
 *
 * It lives in context rather than in the URL because the scope has to survive
 * every navigation, and a query parameter only survives links that remember to
 * carry it — one forgetful `<Link>` and the user is silently looking at
 * someone else's data. In an app whose seventh inviolable rule is tenant
 * isolation, "silently wrong scope" is the failure to design against.
 *
 * It is deliberately NOT a security boundary. This is a display filter over
 * fixtures. Real isolation is the JWT tenant claim plus Row-Level Security in
 * PostgreSQL (CLAUDE.md §2.7); a client-side selector never becomes that, no
 * matter how convincing it looks.
 */
export function TenantProvider({ children }: { children: ReactNode }) {
  // Always starts at ALL_SCOPE so server and first client render agree; the
  // stored value is applied in the effect below, after hydration.
  const [scope, setScopeState] = useState<TenantScope>(ALL_SCOPE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setScopeState(parseScope(stored));
    } catch {
      // Private browsing, or storage disabled. The default scope is correct.
    }
  }, []);

  const setScope = useCallback((next: TenantScope) => {
    setScopeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialiseScope(next));
    } catch {
      // Selection still applies for this session; it just will not persist.
    }
  }, []);

  return <TenantContext value={{ scope, setScope }}>{children}</TenantContext>;
}

export function useTenantScope(): TenantContextValue {
  const value = useContext(TenantContext);
  if (!value) throw new Error('useTenantScope debe usarse dentro de <TenantProvider>');
  return value;
}
