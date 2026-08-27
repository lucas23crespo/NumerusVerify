'use client';

import { cn } from '@/lib/cn';
import { BellIcon, HelpIcon, SearchIcon } from '../ui/icons';
import { CommandPalette, useCommandPalette } from './command-palette';
import { NumiaLauncher } from './numia-launcher';
import { ThemeToggle } from './theme';

/**
 * The bar across the top of the content column.
 *
 * Search moved here out of the sidebar for two reasons. It reaches every RBD in
 * the account, not just the section the rail is scoped to, so the rail was the
 * wrong place to imply it belonged to. And when the rail collapses to icons the
 * search would otherwise shrink to an unlabelled magnifier — here it keeps its
 * full affordance at every width.
 *
 * It sits outside `PageTransition` in the shell, so it does not replay the
 * entrance animation on every navigation. It is also sticky: on a long ledger
 * the ⌘K search and the theme switch stay reachable without scrolling back up,
 * and the `bg-canvas` is what stops the rows showing through as it passes over
 * them.
 */
export function Topbar() {
  const { open, setOpen } = useCommandPalette();

  return (
    <header
      className={cn(
        'sticky top-0 z-20 -mx-8 mb-7 flex items-center gap-2 border-b border-border',
        'bg-canvas px-8 py-3.5',
      )}
    >
      {/* A button, not an input. It opens the ⌘K palette, and a text field that
          silently refuses to be typed into is a worse lie than a control that
          looks like what it does. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'flex w-full max-w-[420px] cursor-pointer items-center gap-2.5',
          'rounded-control border border-border bg-surface px-3.5 py-2',
          'text-left text-[13px] text-text-muted transition-colors',
          'hover:border-border-strong hover:text-text',
        )}
      >
        <SearchIcon width="15" height="15" aria-hidden="true" className="shrink-0" />
        <span className="flex-1 truncate">Buscar RBD, colegio o auditoría…</span>
        <kbd className="shrink-0 rounded-micro border border-border bg-surface-hover px-1.5 py-0.5 font-data text-[10px] text-text-faint">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-0.5">
        {/* NUMIA leads the cluster, separated by a hairline: it opens something,
            the three to its right only toggle a setting or a panel. Grouping it
            with them would bury the one control here anyone actually wants. */}
        <NumiaLauncher />
        <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-border" />

        <ThemeToggle />

        <IconAction label="Ayuda y documentación">
          <HelpIcon width="17" height="17" aria-hidden="true" />
        </IconAction>

        <IconAction label="Notificaciones — 3 sin leer">
          <BellIcon width="17" height="17" aria-hidden="true" />
          {/* The count is a real number in the accessible name above, not just
              a dot: "3 sin leer" is what a screen reader announces, while the
              dot is decorative. */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-[7px] rounded-full bg-state-error ring-2 ring-canvas"
          />
        </IconAction>
      </div>

      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </header>
  );
}

/** A square glyph button in the topbar cluster. `relative` so a badge can pin to it. */
function IconAction({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-control',
        'text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong',
      )}
    >
      {children}
    </button>
  );
}
