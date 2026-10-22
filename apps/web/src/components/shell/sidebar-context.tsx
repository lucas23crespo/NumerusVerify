'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'numerus-verify.sidebar-collapsed';

type SidebarContextValue = {
  readonly collapsed: boolean;
  readonly toggle: () => void;
  /**
   * False until the stored preference has been applied. The shell uses it to
   * withhold the width transition on first paint: without it, a user who left
   * the rail collapsed would watch it animate open and shut on every reload.
   */
  readonly ready: boolean;
  /** Phones only: whether the off-canvas drawer is open. Never persisted. */
  readonly mobileOpen: boolean;
  readonly setMobileOpen: (open: boolean) => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

/**
 * Holds whether the sidebar is collapsed to its icon rail.
 *
 * It sits above both the sidebar and the main column because collapsing
 * changes the shell's grid, not just the aside — the state has to be readable
 * by the thing that owns the columns.
 *
 * Always starts expanded so the server render and the first client render
 * agree; the stored preference is applied in the effect below, after
 * hydration. Same approach as `TenantProvider`.
 */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === 'true');
    } catch {
      // Private browsing, or storage disabled. Expanded is the correct default.
    }
    setReady(true);
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Applies for this session; it just will not persist.
      }
      return next;
    });
  }, []);

  return (
    <SidebarContext value={{ collapsed, toggle, ready, mobileOpen, setMobileOpen }}>
      {children}
    </SidebarContext>
  );
}

export function useSidebar(): SidebarContextValue {
  const value = useContext(SidebarContext);
  if (!value) throw new Error('useSidebar debe usarse dentro de <SidebarProvider>');
  return value;
}
