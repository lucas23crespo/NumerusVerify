'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import type { NavGroup } from '@/lib/navigation';
import type { SessionUser } from '@/lib/session';
import { BellIcon, MenuIcon, SearchIcon } from '../ui/icons';
import { CommandPalette, useCommandPalette } from './command-palette';
import { useSidebar } from './sidebar-context';
import { ThemeToggle } from './theme';

/**
 * The bar across the top of the content column, as in the approved home:
 * wordmark and breadcrumb on the left; workspace, search, theme, notifications
 * and the SAME user as the rail on the right.
 *
 * Search stays here rather than in the rail: it reaches every RBD in the
 * area, and when the rail collapses it would shrink to an unlabelled glyph.
 */
export function AppTopbar({
  tree,
  isActive,
  homeHref,
  workspace,
  user,
}: {
  tree: readonly NavGroup[];
  isActive: (href: string, pathname: string) => boolean;
  homeHref: string;
  workspace: string;
  user: SessionUser;
}) {
  const pathname = usePathname();
  const { open, setOpen } = useCommandPalette();
  const { mobileOpen, setMobileOpen } = useSidebar();
  const crumb = crumbFor(tree, pathname, isActive);

  return (
    <header className="flex h-20 items-center gap-3 border-b border-border">
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Abrir navegación"
        aria-expanded={mobileOpen}
        className={cn(ROUND, 'md:hidden')}
      >
        <MenuIcon width="18" height="18" aria-hidden="true" />
      </button>

      <Link
        href={homeHref}
        className="mr-auto flex min-w-0 items-baseline text-[20px] font-semibold tracking-[-0.9px] text-text-strong max-md:text-[17px]"
      >
        numerus <span className="ml-1.5 font-normal text-text-muted">verify</span>
        {crumb && (
          <span className="ml-4 truncate text-[15px] font-normal tracking-normal text-text-muted max-lg:hidden">
            / {crumb}
          </span>
        )}
      </Link>

      <div className="flex items-center gap-3">
        <p className="border-r border-border pr-5 text-[15px] text-text-muted max-xl:hidden">
          Espacio de trabajo <strong className="ml-2 font-medium text-text">{workspace}</strong>
        </p>

        {/* A button, not an input: it opens the ⌘K palette. */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Buscar colegio, RBD o pantalla (⌘K)"
          className={cn(
            'flex h-[38px] cursor-pointer items-center gap-2 rounded-capsule border border-border bg-surface',
            'px-3.5 text-[14px] text-text-muted transition-colors hover:bg-surface-hover max-sm:w-[38px] max-sm:justify-center max-sm:px-0',
          )}
        >
          <SearchIcon width="15" height="15" aria-hidden="true" className="shrink-0" />
          <span className="max-sm:sr-only">Buscar</span>
          <kbd className="font-data text-[11px] text-text-faint max-md:hidden">⌘K</kbd>
        </button>

        <ThemeToggle />

        <button
          type="button"
          aria-label="Notificaciones, 3 nuevas"
          className={cn(ROUND, 'relative')}
        >
          <BellIcon width="17" height="17" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute top-[7px] right-2 size-[7px] rounded-full border-2 border-surface bg-state-error box-content"
          />
        </button>

        {/* The same user as the rail — one source, `SESSION_USER`. */}
        <span
          title={`${user.name} · ${user.role}`}
          className="grid size-[39px] shrink-0 place-items-center rounded-full bg-brand-wash text-[15px] font-semibold text-brand-ink max-sm:hidden"
        >
          <span aria-hidden="true">{user.initials}</span>
          <span className="sr-only">
            {user.name}, {user.role}
          </span>
        </span>
      </div>

      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </header>
  );
}

const ROUND =
  'grid size-[38px] shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-text transition-colors hover:bg-surface-hover';

/** The label of the current destination in the tree, for the breadcrumb. */
function crumbFor(
  tree: readonly NavGroup[],
  pathname: string,
  isActive: (href: string, pathname: string) => boolean,
): string | null {
  for (const group of tree) {
    if (group.href && isActive(group.href, pathname)) return group.label;
    for (const item of group.items ?? []) {
      if (isActive(item.href, pathname)) return `${group.label} / ${item.label}`;
    }
  }
  return null;
}
