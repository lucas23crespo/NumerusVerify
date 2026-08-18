'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { LogOutIcon, PanelLeftIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { NavIcon } from '@/lib/navigation';
import { type AreaId, AreaSwitcher } from './area-switcher';
import { NAV_ICON } from './nav-icons';
import { useSidebar } from './sidebar-context';

type RailItem = { label: string; href: string; icon?: NavIcon };
type RailGroup = { label: string; items: RailItem[] };

const NAV_ID = 'sidebar-nav';

/**
 * The sidebar, for BOTH areas.
 *
 * The Portal and the Consola used to have two hand-written rails, and they
 * looked like two different products: one had icons and a collapse, the other
 * had accordions and neither. They are two areas of one application, so they
 * are now one component taking a different tree — and any future change to the
 * rail lands in both by construction.
 *
 * What differs stays as props, and it is a short list: the area badge (handled
 * by `AreaSwitcher`), an optional block above the nav (the Portal's tenant
 * switcher), the footer card, and who the user is.
 *
 * The mockups build navigation out of `div.nav-item` with `cursor: pointer`,
 * which is not a link: no keyboard focus, no middle-click, no "open in new
 * tab", no announcement. Here it is a `<nav>` of real `<a>`s, and the current
 * page is marked with `aria-current="page"` rather than colour alone.
 *
 * Collapsed, it becomes a rail of glyphs. Nothing is removed in that state —
 * every label stays in the DOM as `sr-only` text and is repeated in a `title`,
 * so the rail costs a sighted mouse user a hover and costs a screen reader user
 * nothing at all. Hiding a label visually is a layout decision; deleting it is
 * an accessibility bug.
 */
export function SidebarRail({
  area,
  groups,
  isActive,
  expandedNav,
  beforeNav,
  footer,
  user,
}: {
  area: AreaId;
  groups: readonly RailGroup[];
  /** Each area decides what "current" means; the trees nest differently. */
  isActive: (href: string, pathname: string) => boolean;
  /**
   * Replaces the default sections when the rail is expanded. The Portal passes
   * its accordion here; the Consola passes nothing and keeps the flat sections.
   *
   * `groups` is still required either way — it is what the COLLAPSED rail draws,
   * and that has to stay one icon list regardless of how the expanded tree is
   * shaped.
   */
  expandedNav?: ReactNode;
  beforeNav?: ReactNode;
  footer?: ReactNode;
  user: {
    initials: string;
    name: string;
    role: string;
    /** Where the foot link goes, and what it is called. */
    exitHref: string;
    exitLabel: string;
    /** Tints the avatar, so the two areas are told apart at a glance. */
    avatarClass: string;
  };
}) {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={cn(
        'flex flex-col overflow-hidden border-r border-border bg-surface py-4',
        // Pinned to the viewport so the rail stays put while the main column
        // scrolls. `sticky` rather than `fixed`: the grid keeps owning the
        // column width, so the collapse still animates and `main` needs no
        // matching offset to avoid sliding underneath. `self-start` stops the
        // grid stretching it to the full row height, which would leave nothing
        // for it to stick within.
        'sticky top-0 h-screen self-start',
        collapsed ? 'items-center px-3' : 'px-3',
      )}
    >
      <div className={cn('flex w-full items-center gap-1', collapsed && 'flex-col')}>
        <div className="min-w-0 flex-1">
          <AreaSwitcher area={area} collapsed={collapsed} />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-controls={NAV_ID}
          title={collapsed ? 'Expandir navegación' : 'Contraer navegación'}
          className={cn(
            'grid size-8 shrink-0 cursor-pointer place-items-center rounded-control',
            'text-text-faint transition-colors hover:bg-surface-hover hover:text-text-strong',
            collapsed && 'mb-3',
          )}
        >
          <PanelLeftIcon width="16" height="16" aria-hidden="true" />
          <span className="sr-only">
            {collapsed ? 'Expandir navegación' : 'Contraer navegación'}
          </span>
        </button>
      </div>

      {beforeNav}

      {/* The rail is a fixed 100vh, so it cannot grow to fit its content. The
          nav is the flexible part: it scrolls on its own if the viewport is
          short, keeping the brand, the scope switcher and the user row always
          visible. `min-h-0` is what lets a flex child shrink below its content
          height — without it the nav refuses to scroll and the bottom of the
          rail is clipped instead. */}
      <nav
        id={NAV_ID}
        aria-label="Navegación principal"
        className="mt-2 min-h-0 w-full flex-1 overflow-y-auto"
      >
        {!collapsed && expandedNav}

        {(collapsed || !expandedNav) &&
          groups.map((group, index) => (
            <div
              key={group.label}
              className={cn(
                collapsed
                  ? cn('mb-1.5', index > 0 && 'mt-1.5 border-t border-border pt-1.5')
                  : cn('mb-4', index > 0 && 'mt-4'),
              )}
            >
              <h2
                className={cn(
                  collapsed
                    ? 'sr-only'
                    : 'mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.13em] text-text-faint uppercase',
                )}
              >
                {group.label}
              </h2>
              <ul className={collapsed ? 'flex flex-col items-center gap-1' : undefined}>
                {group.items.map((item) => {
                  const active = isActive(item.href, pathname);
                  const Icon = item.icon ? NAV_ICON[item.icon] : null;

                  if (collapsed) {
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          title={item.label}
                          className={cn(
                            'grid size-11 place-items-center rounded-control transition-colors',
                            active
                              ? 'bg-brand text-text-on-brand'
                              : 'text-text-muted hover:bg-surface-hover hover:text-text-strong',
                          )}
                        >
                          {Icon && <Icon width="19" height="19" aria-hidden="true" />}
                          {/* The label is hidden, never dropped. */}
                          <span className="sr-only">{item.label}</span>
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'relative mb-0.5 flex items-center gap-3 rounded-control px-2.5 py-2',
                          'text-[13.5px] transition-colors',
                          active
                            ? 'bg-brand-wash font-semibold text-text-strong'
                            : 'font-medium text-text-muted hover:bg-surface-hover hover:text-text-strong',
                        )}
                      >
                        {/* The current page is marked three ways over: this rule,
                          the brighter glyph, and `aria-current`. Never the fill
                          alone. */}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 left-0 h-[18px] w-[3px] -translate-y-1/2 rounded-r-full bg-brand-lift"
                          />
                        )}
                        {Icon && (
                          <Icon
                            width="17"
                            height="17"
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 transition-colors',
                              active ? 'text-brand-ink' : 'text-text-faint',
                            )}
                          />
                        )}
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </nav>

      {!collapsed && footer}

      {/* Who am I, and as what role — the question every screen in an audit tool
          implicitly answers, and that the mockups never show. Separate from the
          area and scope switchers above on purpose: *who you are*, *what
          product you are in* and *what you are looking at* are three different
          questions, and collapsing them into one menu is how people end up
          acting on the wrong RBD. */}
      <div
        className={cn(
          'border-t border-border',
          collapsed
            ? 'mt-2 flex w-full flex-col items-center gap-1.5 pt-3'
            : 'mt-3 flex items-center gap-2.5 px-1 pt-3',
        )}
      >
        <span
          aria-hidden="true"
          {...(collapsed ? { title: `${user.name} — ${user.role}` } : {})}
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-capsule font-display text-[12.5px] font-semibold',
            user.avatarClass,
          )}
        >
          {user.initials}
        </span>
        {collapsed ? (
          <span className="sr-only">
            Sesión de {user.name}, rol {user.role}
          </span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-text-strong">
              {user.name}
            </span>
            <span className="block truncate text-[11px] text-text-muted">{user.role}</span>
          </span>
        )}

        {/* A link, not a button: with no auth to tear down this only navigates,
            and a link keeps middle-click and open-in-new-tab working. */}
        <Link
          href={user.exitHref}
          title={user.exitLabel}
          className={cn(
            'grid shrink-0 place-items-center rounded-control text-text-faint',
            'transition-colors hover:bg-surface-hover hover:text-text-strong',
            collapsed ? 'size-9' : 'size-8',
          )}
        >
          <LogOutIcon
            width={collapsed ? '17' : '16'}
            height={collapsed ? '17' : '16'}
            aria-hidden="true"
          />
          <span className="sr-only">{user.exitLabel}</span>
        </Link>
      </div>
    </aside>
  );
}
