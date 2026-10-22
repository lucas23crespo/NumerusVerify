import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The mockups' data table.
 *
 * Wrapped in a horizontal scroller so a narrow window scrolls the table rather
 * than the page. This is a presentational table for the prototype — the real
 * screens use TanStack Table (CLAUDE.md §6.5), which this deliberately does not
 * try to pre-empt.
 */
export function Table({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full border-collapse text-[14.5px]">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function Th({ children, numeric = false }: { children: ReactNode; numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        'bg-surface-hover px-2.5 py-[11px] text-[13px] font-medium whitespace-nowrap text-text-muted',
        'first:rounded-l-[9px] last:rounded-r-[9px]',
        numeric ? 'text-right' : 'text-left',
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  numeric = false,
  className,
}: {
  children: ReactNode;
  numeric?: boolean;
  // `| undefined` is required by `exactOptionalPropertyTypes` in
  // tsconfig.base.json: callers pass a conditional that can evaluate to
  // undefined, which a bare `?:` would reject.
  className?: string | undefined;
}) {
  return (
    <td
      className={cn(
        'border-b border-border px-2.5 py-[13px] text-text',
        // Every datum is mono (docs/10-tokens-de-diseno.md); numbers are also
        // tabular so columns line up on the decimal.
        numeric && 'text-right font-data tabular-nums',
        className,
      )}
    >
      {children}
    </td>
  );
}

/**
 * A row that visibly answers the pointer.
 *
 * The mockups' `hover: rgba(255,255,255,0.02)` is 2% white on a near-black
 * canvas — measurably a hover state, perceptually nothing. On a table an
 * auditor reads across four columns, losing your place is the actual failure
 * mode, so the row lights up *and* grows a left rule that marks which line you
 * are on. `focus-within` gets the same treatment: tabbing to a badge or link
 * inside a row should highlight the row, not just the control.
 *
 * The fill is `--color-surface-hover`, which is a step *up* from the panel on
 * dark and a step *down* on light — either way it is the same perceived
 * amount of separation, which a fixed `white/x` could not be.
 */
export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr
      className={cn(
        'group/row transition-colors last:[&>td]:border-b-0',
        'hover:bg-surface-hover focus-within:bg-surface-hover',
        // The rule is drawn on the first cell: `tr` cannot carry a reliable
        // pseudo-element across table layout modes.
        'first:[&>td]:relative',
        "first:[&>td]:before:absolute first:[&>td]:before:inset-y-0 first:[&>td]:before:left-0 first:[&>td]:before:w-0.5 first:[&>td]:before:content-['']",
        'first:[&>td]:before:bg-brand-lift first:[&>td]:before:opacity-0',
        'first:[&>td]:before:transition-opacity',
        'group-hover/row:first:[&>td]:before:opacity-100',
        'group-focus-within/row:first:[&>td]:before:opacity-100',
      )}
    >
      {children}
    </tr>
  );
}
