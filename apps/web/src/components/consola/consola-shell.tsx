'use client';

import type { ReactNode } from 'react';
import { NumiaLauncher } from '@/components/shell/numia-launcher';
import { PageTransition } from '@/components/shell/page-transition';
import { useSidebar } from '@/components/shell/sidebar-context';
import { ThemeToggle } from '@/components/shell/theme';
import { BellIcon, HelpIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { ConsolaSidebar } from './consola-sidebar';

/**
 * The Consola's two-column shell — the same grid as the Portal's, including the
 * collapse. It used to be a fixed 264px rail with no toggle, which made the two
 * areas feel like different applications; they are two areas of one.
 *
 * A client component only because the first column's width depends on whether
 * the rail is collapsed. `children` arrives already rendered from the server
 * layout and passes straight through, so the pages stay server components.
 */
export function ConsolaShell({ children }: { children: ReactNode }) {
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
      <ConsolaSidebar />
      <main className="min-w-0 px-8 pb-16">
        <header className="sticky top-0 z-20 -mx-8 mb-7 flex items-center gap-3 border-b border-border bg-canvas px-8 py-3.5">
          {/* The area label, repeated at the top of the content column. The rail
              says it too, but the rail is easy to stop seeing; this sits above
              whatever screen you are reading. */}
          <p className="rounded-capsule bg-state-warning-wash px-3 py-1 font-data text-[10px] font-semibold tracking-[0.08em] text-state-warning-ink uppercase">
            Consola interna
          </p>
          <p className="hidden text-[12.5px] text-text-muted sm:block">
            Gobierno del modelo de cálculo y gestión de la cartera
          </p>

          <div className="ml-auto flex items-center gap-0.5">
            <NumiaLauncher />
            <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-border" />

            <ThemeToggle />
            <span className="grid size-9 place-items-center rounded-control text-text-muted">
              <HelpIcon width="17" height="17" aria-hidden="true" />
              <span className="sr-only">Ayuda</span>
            </span>
            <span className="grid size-9 place-items-center rounded-control text-text-muted">
              <BellIcon width="17" height="17" aria-hidden="true" />
              <span className="sr-only">Notificaciones</span>
            </span>
          </div>
        </header>

        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
