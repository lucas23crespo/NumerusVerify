import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { SidebarProvider } from '@/components/shell/sidebar-context';
import { TenantProvider } from '@/components/shell/tenant-context';

/**
 * The Portal Cliente's shell: the black rail with the Portal tree, scoped to
 * the signed-in sostenedor. Every screen underneath is only its content.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <TenantProvider area="portal">
      <SidebarProvider>
        <AppShell area="portal">{children}</AppShell>
      </SidebarProvider>
    </TenantProvider>
  );
}
