'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { isActive, NAV_GROUPS, type NavIcon } from '@/lib/navigation';
import {
  ChartIcon,
  ClipboardIcon,
  DocumentIcon,
  HomeIcon,
  LayersIcon,
  LogOutIcon,
  PanelLeftIcon,
  SchoolIcon,
  SettingsIcon,
  UploadIcon,
  WarningIcon,
} from '../ui/icons';
import { useSidebar } from './sidebar-context';
import { TenantSwitcher } from './tenant-switcher';

/** `navigation.ts` carries no JSX, so it names a glyph and this resolves it. */
const NAV_ICON: Record<NavIcon, typeof HomeIcon> = {
  home: HomeIcon,
  audits: ClipboardIcon,
  discrepancies: WarningIcon,
  projections: ChartIcon,
  grant: LayersIcon,
  upload: UploadIcon,
  schools: SchoolIcon,
  reports: DocumentIcon,
  settings: SettingsIcon,
};

const NAV_ID = 'sidebar-nav';

/**
 * The dashboard sidebar, in two widths.
 *
 * The mockups build this out of `div.nav-item` with `cursor: pointer`, which
 * is not a link: no keyboard focus, no middle-click, no "open in new tab", no
 * announcement. CLAUDE.md §6.5 is explicit about not porting that. Here it is
 * a `<nav>` of real `<a>`s, and the current page is marked with
 * `aria-current="page"` rather than colour alone.
 *
 * Collapsed, it becomes a 76px rail of glyphs. Nothing is removed in that
 * state — every label stays in the DOM as `sr-only` text and is repeated in a
 * `title`, so the rail costs a sighted mouse user a hover and costs a screen
 * reader user nothing at all. Hiding a label visually is a layout decision;
 * deleting it is an accessibility bug.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  const toggleButton = (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!collapsed}
      aria-controls={NAV_ID}
      title={collapsed ? 'Expandir navegación' : 'Contraer navegación'}
      className={cn(
        'grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px]',
        'text-white/40 transition-colors outline-none',
        'hover:bg-white/8 hover:text-white/85',
        'focus-visible:ring-2 focus-visible:ring-brand-soft',
      )}
    >
      <PanelLeftIcon width="17" height="17" aria-hidden="true" />
      <span className="sr-only">{collapsed ? 'Expandir navegación' : 'Contraer navegación'}</span>
    </button>
  );

  return (
    <aside
      className={cn(
        'flex flex-col overflow-hidden border-r border-white/6 py-5',
        // Pinned to the viewport so the rail stays put while the main column
        // scrolls. `sticky` rather than `fixed` on purpose: the grid keeps
        // owning the column width, so the 252px ⇄ 76px collapse still animates
        // and `main` needs no matching offset to avoid sliding underneath.
        // `self-start` stops the grid stretching it to the full row height,
        // which would leave nothing for it to stick within.
        'sticky top-0 h-screen self-start',
        // The rail runs the full height, so its foot sits on the bright end of
        // the sheet where bare nav text drops to ~2.5:1. Its own dark veil
        // keeps the whole column on one legible surface, and reads as the same
        // glass as the cards. 0.72 is set by the muted labels at the foot —
        // at 0.62 they measured 4.18:1, under AA.
        'bg-[rgb(10_9_22/0.72)] backdrop-blur-[22px] backdrop-saturate-150',
        collapsed ? 'items-center px-3' : 'px-4',
      )}
    >
      {collapsed ? (
        <>
          <Link
            href="/dashboard"
            title="NumerusNexos"
            className="mb-2 grid size-12 shrink-0 place-items-center rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-brand-soft"
          >
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-[9px] bg-[linear-gradient(135deg,var(--color-brand),var(--color-brand-soft))]"
            >
              <span className="size-1.5 rounded-full bg-state-pending" />
            </span>
            <span className="sr-only">NumerusNexos — ir a Home</span>
          </Link>
          <div className="mb-3">{toggleButton}</div>
        </>
      ) : (
        <div className="mb-4 flex items-center gap-1">
          <Link
            href="/dashboard"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-control px-2 py-1 font-display text-[18px] font-semibold tracking-[-0.01em] text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-brand-soft"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[linear-gradient(135deg,var(--color-brand),var(--color-brand-soft))]"
            >
              <span className="size-1.5 rounded-full bg-state-pending" />
            </span>
            <span className="truncate">NumerusNexos</span>
          </Link>
          {toggleButton}
        </div>
      )}

      <TenantSwitcher collapsed={collapsed} />

      {/* The rail is a fixed 100vh now, so it can no longer grow to fit its
          content. The nav is the flexible part: it scrolls on its own if the
          viewport is short, keeping the brand, the scope switcher and the user
          row always visible. `min-h-0` is what lets a flex child shrink below
          its content height — without it the nav refuses to scroll and the
          bottom of the rail is clipped instead. */}
      <nav
        id={NAV_ID}
        aria-label="Navegación principal"
        className="mt-5 w-full min-h-0 flex-1 overflow-y-auto"
      >
        {NAV_GROUPS.map((group, index) => (
          <div
            key={group.label}
            className={cn(
              collapsed
                ? cn('mb-1.5', index > 0 && 'mt-1.5 border-t border-white/6 pt-1.5')
                : cn('mb-5', index > 0 && 'mt-5 border-t border-white/6 pt-5'),
            )}
          >
            <h2
              className={cn(
                collapsed
                  ? 'sr-only'
                  : 'mb-2 px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/32',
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
                          'grid size-12 place-items-center rounded-[14px]',
                          'transition-colors outline-none',
                          'focus-visible:ring-2 focus-visible:ring-brand-soft',
                          active
                            ? 'bg-brand text-text-strong shadow-[0_8px_20px_-8px_var(--color-brand)]'
                            : 'text-white/40 hover:bg-white/7 hover:text-white/85',
                        )}
                      >
                        {Icon && <Icon width="20" height="20" aria-hidden="true" />}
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
                        'relative mb-0.5 flex items-center gap-3 rounded-[10px] px-2.5 py-2.5',
                        'text-[14px] transition-colors outline-none',
                        'focus-visible:ring-2 focus-visible:ring-brand-soft',
                        active
                          ? 'bg-white/8 font-semibold text-text-strong'
                          : 'font-medium text-white/55 hover:bg-white/5 hover:text-white/85',
                      )}
                    >
                      {/* The current page is marked three ways over: this rule,
                          the brighter glyph, and `aria-current`. Never the fill
                          alone (CLAUDE.md §6.5). */}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1/2 left-0 h-[18px] w-[2.5px] -translate-y-1/2 rounded-r-full bg-brand-soft"
                        />
                      )}
                      {Icon && (
                        <Icon
                          width="18"
                          height="18"
                          aria-hidden="true"
                          className={cn(
                            'shrink-0 transition-colors',
                            active ? 'text-brand-bright' : 'text-white/35',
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

      {collapsed ? (
        <p
          title="Sync en vivo — prototipo con datos de demostración"
          className="grid size-12 shrink-0 place-items-center"
        >
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-state-pending" />
          <span className="sr-only">Sync en vivo. Prototipo · datos de demostración.</span>
        </p>
      ) : (
        <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-3">
          <p className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 shrink-0 animate-pulse rounded-full bg-state-pending"
            />
            <span className="font-mono text-[11px] tracking-[0.04em] text-white/55">
              SYNC EN VIVO
            </span>
          </p>
          {/* Every figure on screen is fixture data from the mockups. Saying so
              once, permanently, is cheaper than a client mistaking a prototype
              for a calculation the engine has not been built to make yet. */}
          <p className="mt-2 border-t border-white/6 pt-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-white/35">
            Prototipo · datos de demostración
          </p>
        </div>
      )}

      {/* Who am I, and as what role — the question every screen in an audit
          tool implicitly answers, and that the mockups never show. The role
          matters: only an Auditor may approve a conciliación (CLAUDE.md §6).

          Separate from the scope switcher at the top on purpose: *who you are*
          and *what you are looking at* are different questions, and collapsing
          them into one menu is how people end up acting on the wrong RBD. */}
      <div
        className={cn(
          'border-t border-white/6',
          collapsed
            ? 'mt-2 flex w-full flex-col items-center gap-1.5 pt-3'
            : 'mt-3 flex items-center gap-2.5 px-1 pt-3',
        )}
      >
        <span
          aria-hidden="true"
          {...(collapsed ? { title: 'Lucas Crespo — Auditor' } : {})}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-soft/25 bg-brand-soft/12 font-display text-[12.5px] font-semibold text-brand-bright"
        >
          LC
        </span>
        {collapsed ? (
          <span className="sr-only">Sesión de Lucas Crespo, rol Auditor</span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-semibold text-white/85">
              Lucas Crespo
            </span>
            <span className="block truncate font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Auditor
            </span>
          </span>
        )}

        {/* A link, not a button: with no auth to tear down this only navigates
            back to the sign-in screen, and a link keeps middle-click and
            open-in-new-tab working. It becomes a real action — clearing the
            session, then redirecting — once there is a session to clear. */}
        <Link
          href="/"
          title="Cerrar sesión"
          className={cn(
            'grid shrink-0 place-items-center rounded-[10px] text-text-muted',
            'transition-colors outline-none hover:bg-white/8 hover:text-text-strong',
            'focus-visible:ring-2 focus-visible:ring-brand-soft',
            collapsed ? 'size-9' : 'size-8',
          )}
        >
          <LogOutIcon
            width={collapsed ? '17' : '16'}
            height={collapsed ? '17' : '16'}
            aria-hidden="true"
          />
          <span className="sr-only">Cerrar sesión</span>
        </Link>
      </div>
    </aside>
  );
}
