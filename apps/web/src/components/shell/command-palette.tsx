'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { type SearchEntry, searchEntries } from '@/lib/search-index';
import { ArrowRightIcon, SchoolIcon } from '../ui/icons';
import { useTenantScope } from './tenant-context';

/**
 * ⌘K / Ctrl-K palette: type an RBD or a name, hit Enter, you are there.
 *
 * Built on the native `<dialog>` rather than a hand-rolled overlay, because
 * `showModal()` gives the three things a modal must have and that hand-rolled
 * ones routinely miss: a focus trap, Esc to close, and inerting the page
 * behind. None of that is worth reimplementing.
 *
 * The listbox is wired with `aria-activedescendant`: focus stays in the input
 * (so typing never breaks) while the arrow keys move a virtual cursor a screen
 * reader still announces.
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const { area, scope, setScope } = useTenantScope();
  const results = searchEntries(query, area);

  // `open` is a prop, but showModal/close are imperative. Sync the two.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setCursor(0);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Keep the active row in view when the cursor runs past the visible window.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  /**
   * Click-outside-to-close, bound natively rather than as an `onClick` prop.
   *
   * A modal `<dialog>` element fills the viewport, so a click whose target is
   * the dialog *itself* — rather than the panel nested inside it — can only
   * have landed on the backdrop.
   */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    function onBackdropClick(event: MouseEvent) {
      if (event.target === dialog) onClose();
    }
    dialog.addEventListener('click', onBackdropClick);
    return () => dialog.removeEventListener('click', onBackdropClick);
  }, [onClose]);

  const go = useCallback(
    (entry: SearchEntry | undefined) => {
      if (!entry) return;
      onClose();
      // Picking a colegio scopes the screen to it — the same thing the sidebar
      // selector does — and lands on the area's Home.
      if (entry.rbd) {
        setScope({ sostenedorId: area === 'portal' ? scope.sostenedorId : null, rbd: entry.rbd });
      }
      router.push(entry.href);
    },
    [area, onClose, router, scope.sostenedorId, setScope],
  );

  return (
    <dialog
      ref={dialogRef}
      // Esc fires `cancel`. Backdrop clicks are bound natively in the effect
      // above; both funnel through `onClose` so the parent's state stays true.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-label="Buscar establecimientos y pantallas"
      className={cn(
        'm-0 w-full max-w-[560px] bg-transparent p-0 text-text',
        'fixed top-[15vh] left-1/2 -translate-x-1/2',
        'backdrop:bg-canvas/70 backdrop:backdrop-blur-sm',
        'open:animate-[palette-in_140ms_ease-out]',
      )}
    >
      <div
        className={cn(
          'overflow-hidden rounded-card border border-border',
          'bg-surface-raised shadow-float',
        )}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <span aria-hidden="true" className="font-data text-[13px] text-brand-ink">
            ⌘
          </span>
          {/* autoFocus is deliberate: the user pressed ⌘K precisely to start
              typing, and a palette that opens without a focused input is
              broken. Scoped to a modal dialog, so it steals focus from
              nothing. */}
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results[cursor] ? `${listId}-${cursor}` : undefined}
            value={query}
            placeholder="Busca por RBD, colegio o pantalla…"
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setCursor((c) => (results.length ? (c + 1) % results.length : 0));
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setCursor((c) => (results.length ? (c - 1 + results.length) % results.length : 0));
              } else if (event.key === 'Enter') {
                event.preventDefault();
                go(results[cursor]);
              }
            }}
            className={cn(
              'w-full bg-transparent py-4 text-[15px] text-text-strong outline-none',
              'placeholder:text-text-muted',
            )}
          />
          <kbd className="shrink-0 rounded-micro border border-border bg-surface-hover px-2 py-1 font-data text-[10px] text-text-muted">
            ESC
          </kbd>
        </div>

        {results.length === 0 ? (
          <p className="px-4 py-9 text-center text-[13px] text-text-muted">
            Sin resultados para <span className="font-data text-text-muted">{query}</span>
          </p>
        ) : (
          // A plain div, not a <ul>: `role="listbox"` would be overriding the
          // list's own semantics, and the options are buttons rather than
          // list items anyway.
          <div
            id={listId}
            ref={listRef}
            role="listbox"
            aria-label="Resultados"
            className="max-h-[320px] overflow-y-auto p-2"
          >
            {results.map((entry, index) => {
              const active = index === cursor;
              return (
                <button
                  key={entry.id}
                  type="button"
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={active}
                  data-index={index}
                  tabIndex={-1}
                  onMouseMove={() => setCursor(index)}
                  onClick={() => go(entry)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 text-left',
                    'transition-colors',
                    active ? 'bg-brand-wash' : 'hover:bg-surface-hover',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-[9px] border',
                      entry.kind === 'establecimiento'
                        ? 'border-brand bg-brand-wash text-brand-ink'
                        : 'border-border bg-surface-hover text-text-muted',
                    )}
                  >
                    {entry.kind === 'establecimiento' ? (
                      <SchoolIcon width="14" height="14" />
                    ) : (
                      <ArrowRightIcon width="14" height="14" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-text-strong">
                      {entry.title}
                    </span>
                    <span className="block truncate font-data text-[10.5px] text-text-muted">
                      {entry.detail}
                    </span>
                  </span>
                  {active && (
                    <kbd className="shrink-0 rounded-micro border border-border bg-surface-hover px-2 py-1 font-data text-[10px] text-text-muted">
                      ↵
                    </kbd>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <p className="border-t border-border px-4 py-2.5 font-data text-[10px] uppercase tracking-[0.1em] text-text-faint">
          ↑↓ navegar · ↵ abrir · esc cerrar
        </p>
      </div>
    </dialog>
  );
}

/** Owns the ⌘K shortcut and hands `open` down. Mounted once, in the shell. */
export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { open, setOpen };
}
