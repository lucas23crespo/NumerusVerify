'use client';

import { type ReactNode, useState } from 'react';
import { cn } from '@/lib/cn';
import { useTenantScope } from '../shell/tenant-context';

export type Column<Row> = {
  readonly header: string;
  readonly numeric?: boolean;
  readonly cell: (row: Row) => ReactNode;
};

/**
 * The table card of the approved home, wired to the scope.
 *
 * Clicking a row filters the whole screen to that RBD; clicking it again goes
 * back to the aggregate view (CEO review). The click lands on a real `<button>`
 * in the first cell, so it works from the keyboard and announces whether the
 * filter is on — the whole row is only a larger mouse target for it.
 */
export function ScopedTable<Row extends { rbd: string; nombre: string }>({
  title,
  rows,
  columns,
  footer,
  empty,
}: {
  title: string;
  rows: readonly Row[];
  columns: readonly Column<Row>[];
  footer: ReactNode;
  empty: string;
}) {
  const { scope, toggleRbd } = useTenantScope();
  const [query, setQuery] = useState('');
  const needle = fold(query.trim());
  const visible = needle
    ? rows.filter((row) => fold(`${row.nombre} ${row.rbd}`).includes(needle))
    : rows;

  return (
    <article className="min-w-0 rounded-[24px] border border-border bg-surface p-2 shadow-raise">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 pt-3.5 pb-4">
        <h2 className="text-[18px] font-medium tracking-[-0.2px] text-text-strong">{title}</h2>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar colegio o RBD"
          aria-label="Buscar colegio o RBD"
          className="min-h-10 w-[200px] rounded-[12px] border border-border bg-surface px-3 py-2 text-[14px] text-text placeholder:text-text-faint max-md:w-full"
        />
      </div>
      <div className="overflow-x-auto px-2">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <caption className="sr-only">
            {title}. Selecciona una fila para filtrar la pantalla a ese colegio; vuelve a
            seleccionarla para ver la vista agregada.
          </caption>
          <thead>
            <tr>
              <th scope="col" className={TH}>
                Colegio
              </th>
              {columns.map((col) => (
                <th key={col.header} scope="col" className={cn(TH, col.numeric && 'text-right')}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="p-[30px] text-center text-text-muted">
                  {rows.length === 0 ? empty : `Sin resultados para “${query}”.`}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const selected = scope.rbd === row.rbd;
                return (
                  <tr
                    key={row.rbd}
                    onClick={() => toggleRbd(row.rbd)}
                    className={cn(
                      'cursor-pointer [&>td]:border-b [&>td]:border-border last:[&>td]:border-b-0',
                      selected ? '[&>td]:bg-brand-wash' : 'hover:[&>td]:bg-surface-hover',
                    )}
                  >
                    <td className={TD}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleRbd(row.rbd);
                        }}
                        className="flex min-w-[180px] cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-brand-wash text-[12px] font-semibold text-brand-ink"
                        >
                          {initials(row.nombre)}
                        </span>
                        <span>
                          <span className="block text-[15px] text-text-strong">{row.nombre}</span>
                          <span className="block font-data text-[13px] text-text-muted">
                            RBD {row.rbd}
                          </span>
                        </span>
                        <span className="sr-only">
                          {selected
                            ? '. Filtro activo; selecciona para quitarlo.'
                            : '. Filtrar pantalla a este colegio.'}
                        </span>
                      </button>
                    </td>
                    {columns.map((col) => (
                      <td
                        key={col.header}
                        className={cn(TD, col.numeric && 'text-right font-data tabular-nums')}
                      >
                        {col.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between gap-3 border-t border-border px-[18px] pt-3.5 pb-2 text-[13px] text-text-muted">
        {footer}
      </div>
    </article>
  );
}

const TH =
  'bg-surface-hover px-2.5 py-[11px] text-[13px] font-medium text-text-muted first:rounded-l-[9px] last:rounded-r-[9px]';
const TD = 'px-2.5 py-[13px] text-[15px] text-text';

function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => w.length > 2);
  return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')).toUpperCase();
}

function fold(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
