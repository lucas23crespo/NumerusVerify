'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { isActive, NAV_GROUPS } from '@/lib/navigation';
import { SearchIcon } from '../ui/icons';
import { CommandPalette, useCommandPalette } from './command-palette';
import { TenantSwitcher } from './tenant-switcher';

/**
 * The dashboard sidebar.
 *
 * The mockups build this out of `div.nav-item` with `cursor: pointer`, which
 * is not a link: no keyboard focus, no middle-click, no "open in new tab", no
 * announcement. CLAUDE.md §6.5 is explicit about not porting that. Here it is
 * a `<nav>` of real `<a>`s, and the current page is marked with
 * `aria-current="page"` rather than colour alone.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { open, setOpen } = useCommandPalette();

  return (
    <aside className="flex flex-col border-r border-white/6 px-[22px] py-[30px]">
      <Link
        href="/"
        className="mb-7 flex items-center gap-[11px] rounded-control font-display text-xl font-semibold tracking-[-0.01em] text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-brand-soft"
      >
        <span
          aria-hidden="true"
          className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[linear-gradient(135deg,var(--color-brand),var(--color-brand-soft))] shadow-[0_0_18px_rgb(30_63_212/0.55)]"
        >
          <span className="size-2 rounded-full bg-state-pending" />
        </span>
        NumerusNexos
      </Link>

      <TenantSwitcher />

      {/* The palette is the only way to reach one of 850–1.200 RBDs, so the
          shortcut has to be visible rather than folklore. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'mb-9 flex w-full cursor-pointer items-center gap-2.5 rounded-control',
          'border border-white/8 bg-white/4 px-3 py-2.5 text-left',
          'text-[13px] text-text-muted transition-colors outline-none',
          'hover:border-white/14 hover:bg-white/7 hover:text-text',
          'focus-visible:ring-2 focus-visible:ring-brand-soft',
        )}
      >
        <SearchIcon width="14" height="14" aria-hidden="true" />
        <span className="flex-1">Buscar…</span>
        <kbd className="rounded-micro border border-white/12 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/45">
          ⌘K
        </kbd>
      </button>

      <nav aria-label="Navegación principal">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-[30px]">
            <h2 className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-white/28">
              {group.label}
            </h2>
            <ul>
              {group.items.map((item) => {
                const active = isActive(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'mb-0.5 flex items-center gap-[11px] rounded-[9px] px-3 py-[11px]',
                        'text-[13.5px] font-semibold transition-colors outline-none',
                        'focus-visible:ring-2 focus-visible:ring-brand-soft',
                        active
                          ? 'bg-[linear-gradient(90deg,rgb(30_63_212/0.35),rgb(30_63_212/0.05))] text-text-strong shadow-[inset_1px_0_0_var(--color-brand-soft)]'
                          : 'text-white/50 hover:bg-white/4 hover:text-white/85',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 shrink-0 rounded-full',
                          active
                            ? 'bg-brand-soft shadow-[0_0_8px_var(--color-brand-soft)]'
                            : 'bg-white/25',
                        )}
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Who am I, and as what role — the question every screen in an audit
          tool implicitly answers, and that the mockups never show. The role
          matters: only an Auditor may approve a conciliación (CLAUDE.md §6).

          Separate from the scope switcher at the top on purpose: *who you are*
          and *what you are looking at* are different questions, and collapsing
          them into one menu is how people end up acting on the wrong RBD. */}
      <div className="mt-auto mb-3 flex items-center gap-2.5 rounded-xl border border-white/6 bg-white/3 px-3 py-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-brand-soft/25 bg-brand-soft/12 font-display text-[13px] font-semibold text-brand-bright"
        >
          LC
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[12.5px] font-semibold text-white/85">
            Lucas Crespo
          </span>
          <span className="block truncate font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
            Auditor
          </span>
        </span>
      </div>

      <div className="rounded-xl border border-white/6 bg-white/3 px-3 py-4">
        <p>
          <span
            aria-hidden="true"
            className="mr-[7px] inline-block size-[7px] animate-pulse rounded-full bg-state-pending shadow-[0_0_8px_var(--color-state-pending)]"
          />
          <span className="font-mono text-[11px] text-white/45">SYNC EN VIVO</span>
        </p>
        {/* Every figure on screen is fixture data from the mockups. Saying so
            once, permanently, is cheaper than a client mistaking a prototype
            for a calculation the engine has not been built to make yet. */}
        <p className="mt-2 border-t border-white/6 pt-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-white/30">
          Prototipo · datos de demostración
        </p>
      </div>

      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </aside>
  );
}
