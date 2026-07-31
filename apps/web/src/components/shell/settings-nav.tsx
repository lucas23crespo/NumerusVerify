'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BellIcon,
  CardIcon,
  PlugIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { SETTINGS_NAV } from '@/lib/navigation';

const ICONS = {
  '/configuracion/general': SettingsIcon,
  '/configuracion/notificaciones': BellIcon,
  '/configuracion/usuarios': UsersIcon,
  '/configuracion/integraciones': PlugIcon,
  '/configuracion/seguridad': ShieldIcon,
  '/configuracion/facturacion': CardIcon,
} as const;

/** The settings sub-navigation, as a labelled `<nav>` of real links. */
export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Secciones de configuración"
      className="h-fit rounded-card border border-border bg-[linear-gradient(160deg,rgb(255_255_255/0.05),rgb(255_255_255/0.015))] p-2 backdrop-blur-[6px]"
    >
      <ul>
        {SETTINGS_NAV.map((item) => {
          const Icon = ICONS[item.href as keyof typeof ICONS];
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-control px-3 py-2.5 text-[13px] font-semibold',
                  'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-soft',
                  active
                    ? 'bg-brand-soft/12 text-text-strong'
                    : 'text-text-muted hover:bg-white/4 hover:text-white/85',
                )}
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-lg border',
                    active
                      ? 'border-brand-soft/40 bg-brand-soft/18 text-brand-soft'
                      : 'border-border bg-white/3 text-text-muted',
                  )}
                >
                  <Icon width="15" height="15" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
