import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { SidebarProvider } from '@/components/shell/sidebar-context';
import { TenantProvider } from '@/components/shell/tenant-context';

/**
 * The Consola's layout.
 *
 * A sibling of `(dashboard)`, not a child: this area has its own tree and —
 * once auth exists — its own role gate, which belongs HERE, in one place.
 * Nothing in it should be reachable by a sostenedor's own users.
 *
 * It has a `TenantProvider` of its own since the CEO review (2026-10-19): the
 * Consola reads the role's cartera by default ("Toda mi cartera") and can be
 * narrowed to one sostenedor and one colegio. Its scope is stored apart from
 * the Portal's, so the two never leak into each other.
 */
export default function ConsolaLayout({ children }: { children: ReactNode }) {
  return (
    <TenantProvider area="consola">
      <SidebarProvider>
        <AppShell area="consola">{children}</AppShell>
      </SidebarProvider>
    </TenantProvider>
  );
}
