'use client';

import { SidebarRail } from '@/components/shell/sidebar-rail';
import { CONSOLA_NAV, isConsolaActive } from '@/lib/consola-navigation';

/**
 * The Consola rail.
 *
 * Same component as the Portal's — see `SidebarRail`. What differs: no tenant
 * switcher (the Consola reads the whole cartera by definition, so a scope
 * control here would be a lie), an amber avatar rather than blue, and a foot
 * link that crosses to the Portal instead of signing out.
 */
export function ConsolaSidebar() {
  return (
    <SidebarRail
      area="consola"
      groups={CONSOLA_NAV}
      isActive={isConsolaActive}
      footer={
        <div className="rounded-card border border-border bg-surface-sunk px-3 py-2.5">
          <p className="font-mono text-[9.5px] leading-relaxed tracking-[0.08em] text-text-faint uppercase">
            Prototipo · datos de demostración
          </p>
        </div>
      }
      user={{
        initials: 'LC',
        name: 'Lucas Crespo',
        role: 'Administrador',
        exitHref: '/dashboard',
        exitLabel: 'Ir al Portal Cliente',
        avatarClass: 'bg-state-warning-wash text-state-warning-ink',
      }}
    />
  );
}
