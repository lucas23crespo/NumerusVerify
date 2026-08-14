import type { ReactNode } from 'react';
import { ConsolaShell } from '@/components/consola/consola-shell';
import { SidebarProvider } from '@/components/shell/sidebar-context';

/**
 * The Consola's layout.
 *
 * A sibling of `(dashboard)`, not a child: this area has its own shell, its own
 * navigation and — once auth exists — its own role gate. Nothing here should be
 * reachable by a sostenedor's own users, and keeping the two trees apart at the
 * routing level is what makes that check a single place rather than a
 * per-screen habit.
 *
 * `SidebarProvider` is shared with the Portal, so the collapse preference
 * follows you across areas: collapsing the rail is a statement about your
 * screen, not about which product you happen to be in.
 *
 * No `TenantProvider`, though. The Portal is always scoped to one sostenedor;
 * the Consola reads across the whole cartera by definition, so a tenant scope
 * here would be a control that lies about what you are looking at.
 */
export default function ConsolaLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <ConsolaShell>{children}</ConsolaShell>
    </SidebarProvider>
  );
}
