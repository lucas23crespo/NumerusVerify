'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDownIcon, LogOutIcon, PanelLeftIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { groupBadge, groupHref, isGroupActive, type NavGroup } from '@/lib/navigation';
import type { SessionUser } from '@/lib/session';
import { Logo } from './logo';
import { NAV_ICON } from './nav-icons';
import { ScopeSelector } from './scope-selector';
import { useSidebar } from './sidebar-context';

const NAV_ID = 'sidebar-nav';

/**
 * The black, floating, collapsible rail of the approved home — for BOTH areas.
 *
 * One component, two trees: the Portal passes `NAV_GROUPS`, the Consola
 * `CONSOLA_NAV`. They never mix (CLAUDE.md §6.4b), and any change to the rail
 * lands in both by construction.
 *
 * Accordions are closed except the group you are in, so the whole menu fits
 * without scrolling (CEO review). A group that owns a route is a `<Link>`; a
 * group that owns children is a `<button aria-expanded>`; every child is a real
 * `<Link>` with `aria-current`. The mockup builds this from `div`s with
 * `cursor: pointer`, which cannot be tabbed to or opened in a new tab.
 *
 * Collapsed, it becomes 68px of glyphs. Labels stay in the DOM as `sr-only`
 * text and in a `title`, so the rail costs a sighted mouse user a hover and a
 * screen reader user nothing. On phones it is an off-canvas drawer.
 */
export function AppSidebar({
  tree,
  isActive,
  sectionLabel,
  homeHref,
  user,
}: {
  tree: readonly NavGroup[];
  /** Each area decides what "current" means; the trees nest differently. */
  isActive: (href: string, pathname: string) => boolean;
  sectionLabel: string;
  homeHref: string;
  user: SessionUser;
}) {
  const pathname = usePathname();
  const { collapsed, toggle, mobileOpen, setMobileOpen } = useSidebar();

  // A route change closes the phone drawer — you picked where to go.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on navigation by design
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  // The drawer is always the full rail; "collapsed" is a desktop preference.
  const compact = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          tabIndex={-1}
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-29 bg-[#080e1c80] backdrop-blur-[3px] md:hidden"
        />
      )}

      <aside
        aria-label="Navegación principal"
        className={cn(
          'fixed top-3.5 bottom-3.5 left-3.5 z-30 flex flex-col',
          'border border-rail-line bg-rail text-rail-text shadow-[0_8px_25px_#00000010]',
          'transition-[width,transform] duration-200 ease-out',
          compact
            ? 'w-[68px] rounded-[22px] px-[9px] pt-4 pb-3'
            : 'w-[266px] rounded-[25px] px-3 pt-4 pb-3',
          // Phones: off-canvas until opened, always full width.
          'max-md:w-[280px] max-md:rounded-[25px] max-md:px-3',
          mobileOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-[310px]',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2.5 pb-4',
            compact ? 'flex-col gap-3 px-0' : 'px-[3px]',
          )}
        >
          <Logo href={homeHref} compact={compact} />
          <button
            type="button"
            onClick={() => (mobileOpen ? setMobileOpen(false) : toggle())}
            aria-expanded={!compact}
            aria-controls={NAV_ID}
            title={compact ? 'Expandir navegación' : 'Contraer navegación'}
            className="grid h-[30px] w-7 shrink-0 cursor-pointer place-items-center rounded-[9px] bg-[#252c38] text-rail-muted transition-colors hover:bg-[#354056] hover:text-white"
          >
            <PanelLeftIcon
              width="16"
              height="16"
              aria-hidden="true"
              className={cn(compact && 'rotate-180')}
            />
            <span className="sr-only">
              {compact ? 'Expandir navegación' : 'Contraer navegación'}
            </span>
          </button>
        </div>

        <ScopeSelector />

        {!compact && (
          <p className="mb-2.5 px-3 text-[12px] tracking-[0.12em] text-rail-faint uppercase">
            {sectionLabel}
          </p>
        )}

        {/* The nav is the flexible part of a fixed-height rail: it scrolls on
            its own if the viewport is short, keeping the brand, the scope card
            and the user row always visible. */}
        <nav
          id={NAV_ID}
          aria-label={sectionLabel}
          className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#414c61_transparent]"
        >
          {compact ? (
            <CompactTree tree={tree} isActive={isActive} pathname={pathname} />
          ) : (
            <AccordionTree tree={tree} isActive={isActive} pathname={pathname} />
          )}
        </nav>

        <div className="mt-3 shrink-0 border-t border-rail-line pt-3">
          {!compact && (
            // Every figure on screen is fixture data. Saying so once,
            // permanently, is cheaper than a prototype mistaken for a
            // calculation the engine has not been built to make yet.
            <p className="px-2 pb-3 text-[12px] leading-relaxed text-rail-faint">
              <span
                aria-hidden="true"
                className="mr-1.5 inline-block size-[5px] rounded-full bg-brand-soft align-middle"
              />
              Prototipo · datos de demostración
            </p>
          )}
          <div className={cn('flex items-center gap-2.5', compact ? 'justify-center' : 'px-1')}>
            <span
              aria-hidden="true"
              title={`${user.name} · ${user.role}`}
              className="grid size-[33px] shrink-0 place-items-center rounded-full bg-[#2b3d63] text-[13px] font-semibold text-[#cadcff]"
            >
              {user.initials}
            </span>
            {compact ? (
              <span className="sr-only">
                Sesión de {user.name}, {user.role}
              </span>
            ) : (
              <>
                <span className="min-w-0 flex-1 text-[14px] leading-snug">
                  <span className="block truncate">{user.name}</span>
                  <span className="block truncate text-[12.5px] text-rail-faint">{user.role}</span>
                </span>
                {/* A link, not a button: with no auth to tear down this only
                    navigates, and a link keeps open-in-new-tab working. */}
                <Link
                  href="/"
                  title="Cerrar sesión"
                  className="grid h-[30px] w-7 shrink-0 place-items-center rounded-[9px] text-[#9baac2] transition-colors hover:bg-[#303a4c] hover:text-white"
                >
                  <LogOutIcon width="16" height="16" aria-hidden="true" />
                  <span className="sr-only">Cerrar sesión</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

type TreeProps = {
  tree: readonly NavGroup[];
  isActive: (href: string, pathname: string) => boolean;
  pathname: string;
};

const ROW =
  'flex w-full min-h-[44px] items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[15px] text-left transition-colors';
const ROW_IDLE = 'text-rail-muted hover:bg-rail-hover hover:text-white';
const ROW_CURRENT = 'bg-brand text-white shadow-[inset_0_1px_0_#ffffff26,0_6px_16px_#2057ed40]';

function AccordionTree({ tree, isActive, pathname }: TreeProps) {
  /**
   * Which groups the user opened by hand, and on which route. The route's own
   * group is always open on top of this; arriving somewhere new discards the
   * hand-opened set, so the rail never hides the page you just navigated to.
   */
  const [manual, setManual] = useState<{ path: string; open: readonly string[] }>({
    path: pathname,
    open: [],
  });
  const opened = manual.path === pathname ? manual.open : [];

  return (
    <ul className="flex flex-col gap-1">
      {tree.map((group) => {
        const Icon = NAV_ICON[group.icon];
        const active = isGroupActive(group, pathname, isActive);

        if (!group.items) {
          const href = group.href ?? '/';
          return (
            <li key={group.label}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(ROW, active ? ROW_CURRENT : ROW_IDLE)}
              >
                <Icon width="17" height="17" aria-hidden="true" className="shrink-0" />
                {group.label}
              </Link>
            </li>
          );
        }

        const open = active || opened.includes(group.label);
        const panelId = `nav-${group.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
        const badge = groupBadge(group);

        return (
          <li key={group.label}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() =>
                setManual({
                  path: pathname,
                  open: opened.includes(group.label)
                    ? opened.filter((label) => label !== group.label)
                    : [...opened, group.label],
                })
              }
              className={cn(ROW, 'cursor-pointer', active ? 'text-white' : ROW_IDLE)}
            >
              <Icon width="17" height="17" aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 flex-1">{group.label}</span>
              {!open && badge > 0 && (
                <span
                  aria-hidden="true"
                  className="size-[7px] shrink-0 rounded-full bg-state-error"
                />
              )}
              <ChevronDownIcon
                width="13"
                height="13"
                aria-hidden="true"
                className={cn('shrink-0 transition-transform duration-150', open && 'rotate-180')}
              />
            </button>

            {/* `hidden` rather than unmounting: in-page find still reaches the
                children, and document order stays stable. */}
            <ul
              id={panelId}
              hidden={!open}
              className="mt-1 mb-1.5 ml-5 flex flex-col gap-0.5 border-l border-[#364054] pl-2.5"
            >
              {group.items.map((item) => {
                const current = isActive(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? 'page' : undefined}
                      aria-label={
                        item.badge
                          ? `${item.label}, ${item.badge} discrepancias abiertas`
                          : undefined
                      }
                      className={cn(
                        'relative flex items-center gap-2 rounded-[9px] px-2.5 py-2.5 text-[14px] leading-snug transition-colors',
                        current
                          ? 'bg-rail-hover font-medium text-white'
                          : 'text-[#a4b0c6] hover:bg-rail-hover hover:text-white',
                      )}
                    >
                      {/* Current is marked three ways: this rule, the weight
                          and `aria-current`. Never the fill alone. */}
                      {current && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1/2 -left-[11px] h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-brand-soft"
                        />
                      )}
                      <span className="min-w-0 flex-1">{item.label}</span>
                      {item.badge ? (
                        <span
                          aria-hidden="true"
                          className="grid h-5 min-w-[22px] place-items-center rounded-[10px] bg-state-error px-1.5 text-[12px] font-semibold text-white"
                        >
                          {item.badge}
                        </span>
                      ) : !item.hasMockup ? (
                        <span
                          title="Pantalla pendiente de diseño"
                          className="size-1 shrink-0 rounded-full bg-rail-faint"
                        >
                          <span className="sr-only">Pantalla pendiente de diseño</span>
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function CompactTree({ tree, isActive, pathname }: TreeProps) {
  return (
    <ul className="flex flex-col items-center gap-[7px]">
      {tree.map((group) => {
        const Icon = NAV_ICON[group.icon];
        const active = isGroupActive(group, pathname, isActive);
        const badge = group.items ? groupBadge(group) : 0;
        const label = badge > 0 ? `${group.label} · ${badge} discrepancias` : group.label;
        return (
          <li key={group.label}>
            <Link
              href={groupHref(group)}
              aria-current={active ? 'page' : undefined}
              title={label}
              className={cn(
                'relative grid h-11 w-[46px] place-items-center rounded-[12px] transition-colors',
                active ? ROW_CURRENT : ROW_IDLE,
              )}
            >
              <Icon width="18" height="18" aria-hidden="true" />
              <span className="sr-only">{label}</span>
              {badge > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-[9px] right-[10px] size-[7px] rounded-full bg-state-error ring-2 ring-rail"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
