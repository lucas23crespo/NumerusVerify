import type { ReactNode } from 'react';
import { PageTransition } from '@/components/shell/page-transition';
import { Sidebar } from '@/components/shell/sidebar';
import { TenantProvider } from '@/components/shell/tenant-context';

/**
 * The dashboard shell: fixed sidebar, scrolling main column.
 *
 * The nine mockups each carry their own copy of this markup. Here it exists
 * once, and every screen underneath is only its content.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Decorative grid wash from the mockups. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(rgb(255_255_255/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.025)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_100%_60%_at_50%_0%,black,transparent_70%)]"
      />
      {/* The provider wraps sidebar and content together: the switcher lives in
          one and everything it scopes lives in the other. */}
      <TenantProvider>
        <div className="relative z-1 grid min-h-screen grid-cols-[252px_1fr]">
          <Sidebar />
          <main className="min-w-0 px-12 pt-10 pb-[70px]">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </TenantProvider>
    </>
  );
}
