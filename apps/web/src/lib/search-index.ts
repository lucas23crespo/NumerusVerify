/**
 * The corpus behind the ⌘K palette.
 *
 * Two kinds of thing are searchable, because they are the two ways a user
 * actually navigates this product:
 *
 *   1. destinations — every route in the sidebar tree, and
 *   2. establecimientos — by RBD or by name.
 *
 * (2) is the point. The domain's natural key is the RBD (CLAUDE.md §4) and the
 * target scale is 850–1.200 of them, so a fixed sidebar can never be the way
 * you reach one. Typing `30112` has to be the fast path.
 *
 * The establecimiento entries are DERIVED from the existing fixtures rather
 * than written fresh: inventing a roster of schools here would put names on
 * screen that no mockup backs. When the API arrives this module is replaced by
 * a query, and the shape below is what it has to return.
 */

import { RECENT_AUDITS, SIGE_PAYMENT_ORDERS, VALIDATION_ROWS } from './demo-data';
import { INTEGRATIONS_NAV, NAV_GROUPS, SETTINGS_NAV } from './navigation';

export type SearchEntry = {
  readonly id: string;
  /** What the row reads as. */
  readonly title: string;
  /** The mono line under the title: an RBD, or the section a route sits in. */
  readonly detail: string;
  readonly href: string;
  readonly kind: 'establecimiento' | 'destino';
  /** Extra text matched against the query but never displayed. */
  readonly keywords: string;
};

function destinations(): SearchEntry[] {
  // A group either owns a route or owns children, so both shapes have to
  // reach the index — a single-route group like Simulación has no `items` and
  // would otherwise be unsearchable.
  const fromGroups = NAV_GROUPS.flatMap((group) => {
    if (!group.items) {
      return group.href
        ? [
            {
              id: `destino:${group.href}`,
              title: group.label,
              detail: 'Portal Cliente',
              href: group.href,
              kind: 'destino' as const,
              keywords: group.label,
            },
          ]
        : [];
    }

    return group.items.map((item) => ({
      id: `destino:${item.href}`,
      title: item.label,
      detail: group.label,
      href: item.href,
      kind: 'destino' as const,
      keywords: `${item.label} ${group.label}`,
    }));
  });

  const fromSettings = [...SETTINGS_NAV, ...INTEGRATIONS_NAV].map((item) => ({
    id: `destino:${item.href}`,
    title: item.label,
    detail: 'Configuración',
    href: item.href,
    kind: 'destino' as const,
    keywords: `${item.label} configuración ajustes`,
  }));

  // Both lists carry `/configuracion/general`; the sidebar entry wins.
  const seen = new Set<string>();
  return [...fromGroups, ...fromSettings].filter((entry) => {
    if (seen.has(entry.href)) return false;
    seen.add(entry.href);
    return true;
  });
}

function establecimientos(): SearchEntry[] {
  const rows = [...RECENT_AUDITS, ...VALIDATION_ROWS, ...SIGE_PAYMENT_ORDERS];
  const byRbd = new Map<string, SearchEntry>();

  for (const row of rows) {
    if (byRbd.has(row.rbd)) continue;
    byRbd.set(row.rbd, {
      id: `rbd:${row.rbd}`,
      title: row.colegio,
      detail: `RBD ${row.rbd}`,
      // No per-establecimiento screen exists yet, so the palette lands on the
      // roster rather than a route that would 404 (docs/11-inventario-funcional.md).
      href: '/colegios',
      kind: 'establecimiento',
      keywords: `${row.colegio} ${row.rbd} colegio establecimiento`,
    });
  }

  return [...byRbd.values()];
}

export const SEARCH_ENTRIES: readonly SearchEntry[] = [
  ...establecimientos(),
  ...destinations(),
] as const;

/** Strips accents and case so `cordillera` finds `Escuela Cordillera`. */
function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Ranks entries against a query.
 *
 * Deliberately not fuzzy. An auditor typing `30112` wants RBD 30112 and
 * nothing else; a matcher that also volunteers 30121 because the characters
 * are close is a liability in a product about reconciling exact figures.
 * Prefix beats word-start beats substring, and that is the whole ranking.
 */
export function searchEntries(query: string, limit = 8): readonly SearchEntry[] {
  const needle = fold(query.trim());
  if (!needle) return SEARCH_ENTRIES.slice(0, limit);

  const scored: { entry: SearchEntry; score: number }[] = [];

  for (const entry of SEARCH_ENTRIES) {
    const title = fold(entry.title);
    const haystack = fold(`${entry.title} ${entry.detail} ${entry.keywords}`);

    let score: number;
    if (title.startsWith(needle)) score = 0;
    else if (fold(entry.detail).includes(needle)) score = 1;
    else if (haystack.includes(` ${needle}`)) score = 2;
    else if (haystack.includes(needle)) score = 3;
    else continue;

    // An establecimiento outranks a route at equal score: the roster is what
    // grows to 1.200 entries, the menu stays at fifteen.
    scored.push({ entry, score: entry.kind === 'establecimiento' ? score : score + 0.5 });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.entry.title.localeCompare(b.entry.title, 'es'))
    .slice(0, limit)
    .map((item) => item.entry);
}
