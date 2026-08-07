'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { PageTransition } from './page-transition';
import { Sidebar } from './sidebar';
import { useSidebar } from './sidebar-context';
import { Topbar } from './topbar';

/**
 * The two-column grid of the dashboard.
 *
 * A client component only because the first column's width depends on whether
 * the sidebar is collapsed. `children` arrives already rendered from the
 * server layout and passes straight through, so the pages themselves stay
 * server components.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { collapsed, ready } = useSidebar();

  return (
    <div
      className={cn(
        'relative z-1 grid min-h-screen',
        collapsed ? 'grid-cols-[76px_1fr]' : 'grid-cols-[252px_1fr]',
        // Withheld until the stored preference is in, so a collapsed rail does
        // not animate open and shut on every reload.
        ready && 'transition-[grid-template-columns] duration-200 ease-out',
      )}
    >
      <Sidebar />
      <main className={cn('min-w-0 pt-7 pb-[70px]', collapsed ? 'px-8' : 'px-12')}>
        <Topbar />
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
