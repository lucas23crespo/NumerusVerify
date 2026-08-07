'use client';

import { cn } from '@/lib/cn';
import { SearchIcon } from '../ui/icons';
import { CommandPalette, useCommandPalette } from './command-palette';

/**
 * The bar across the top of the content column.
 *
 * Search moved here out of the sidebar for two reasons. It reaches every RBD
 * in the account, not just the section the rail is scoped to, so the rail was
 * the wrong place to imply it belonged to. And when the rail collapses to
 * icons the search would otherwise shrink to an unlabelled magnifier — here it
 * keeps its full affordance at every width.
 *
 * It sits outside `PageTransition` in the shell, so it does not replay the
 * entrance animation on every navigation.
 */
export function Topbar() {
  const { open, setOpen } = useCommandPalette();

  return (
    <header className="mb-8 flex items-center gap-3">
      {/* A button, not an input. It opens the ⌘K palette, and a text field
          that silently refuses to be typed into is a worse lie than a control
          that looks like what it does. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'flex w-full max-w-[460px] cursor-pointer items-center gap-2.5',
          'rounded-control border border-border bg-[var(--glass-tint)]',
          'px-3.5 py-2.5 text-left backdrop-blur-[18px]',
          'text-[13.5px] text-text-muted transition-colors outline-none',
          'hover:border-white/22 hover:text-text',
          'focus-visible:ring-2 focus-visible:ring-brand-soft',
        )}
      >
        <SearchIcon width="16" height="16" aria-hidden="true" className="shrink-0" />
        <span className="flex-1 truncate">Buscar RBD, colegio o auditoría…</span>
        <kbd className="shrink-0 rounded-micro border border-white/12 bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-white/50">
          ⌘K
        </kbd>
      </button>

      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
