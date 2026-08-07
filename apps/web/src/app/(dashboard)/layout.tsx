import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/shell/dashboard-shell';
import { SidebarProvider } from '@/components/shell/sidebar-context';
import { TenantProvider } from '@/components/shell/tenant-context';

/**
 * The dashboard shell: fixed sidebar, scrolling main column.
 *
 * The nine mockups each carry their own copy of this markup. Here it exists
 * once, and every screen underneath is only its content.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    /* The mockups' decorative 48px grid wash used to sit here. It was drawn
       for a flat near-black canvas; over the lit sheet in globals.css it read
       as a screen door across the light, so it is gone. The sheet is the
       background now. */
    <TenantProvider>
      <SidebarProvider>
        <DashboardShell>{children}</DashboardShell>
      </SidebarProvider>
    </TenantProvider>
  );
}
