'use client';

import { isActive, NAV_GROUPS } from '@/lib/navigation';
import { useSidebar } from './sidebar-context';
import { SidebarRail } from './sidebar-rail';
import { TenantSwitcher } from './tenant-switcher';

/**
 * The Portal Cliente rail.
 *
 * Everything structural lives in `SidebarRail`, shared with the Consola. What
 * is left here is what actually differs: the tenant switcher above the nav —
 * the Portal is always scoped to one sostenedor, the Consola never is — and the
 * live-sync footer.
 */
export function Sidebar() {
  const { collapsed } = useSidebar();

  return (
    <SidebarRail
      area="portal"
      groups={NAV_GROUPS}
      isActive={isActive}
      beforeNav={<TenantSwitcher collapsed={collapsed} />}
      footer={
        <div className="rounded-card border border-border bg-surface-sunk px-3 py-2.5">
          <p className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 shrink-0 animate-pulse rounded-full bg-state-ok"
            />
            <span className="font-mono text-[10.5px] tracking-[0.04em] text-text-muted">
              SYNC EN VIVO
            </span>
          </p>
          {/* Every figure on screen is fixture data. Saying so once, permanently,
              is cheaper than a client mistaking a prototype for a calculation the
              engine has not been built to make yet. */}
          <p className="mt-2 border-t border-border pt-2 font-mono text-[9.5px] leading-relaxed tracking-[0.08em] text-text-faint uppercase">
            Prototipo · datos de demostración
          </p>
        </div>
      }
      user={{
        initials: 'LC',
        name: 'Lucas Crespo',
        role: 'Auditor',
        exitHref: '/',
        exitLabel: 'Cerrar sesión',
        avatarClass: 'bg-brand-wash text-brand-ink',
      }}
    />
  );
}
