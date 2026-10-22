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
 * The establecimiento entries come from the demo cartera (`cartera.ts`), the
 * same rows the Homes and the scope selector read. When the API arrives this
 * module is replaced by a query, and the shape below is what it has to return.
 */

import { COLEGIOS, colegiosOf, PORTAL_SOSTENEDOR_ID, sostenedorById } from './cartera';
import { CONSOLA_NAV } from './consola-navigation';
import { INTEGRATIONS_NAV, NAV_GROUPS, type NavGroup, SETTINGS_NAV } from './navigation';
import type { AreaId } from './tenant';

export type SearchEntry = {
  readonly id: string;
  /** What the row reads as. */
  readonly title: string;
  /** The second line: "RBD - sostenedor", or the section a route sits in. */
  readonly detail: string;
  readonly href: string;
  readonly kind: 'establecimiento' | 'destino';
  /** Set on establecimientos: picking one scopes the screen to this RBD. */
  readonly rbd?: string;
  /** Extra text matched against the query but never displayed. */
  readonly keywords: string;
};

function fromTree(groups: readonly NavGroup[], areaLabel: string): SearchEntry[] {
  // A group either owns a route or owns children, so both shapes have to
  // reach the index — a single-route group like Simulación has no `items` and
  // would otherwise be unsearchable.
  return groups.flatMap((group) => {
    if (!group.items) {
      return group.href
        ? [
            {
              id: `destino:${group.href}`,
              title: group.label,
              detail: areaLabel,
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
}

function destinations(area: AreaId): SearchEntry[] {
  // Each area only ever indexes its own tree: the Portal's palette must not
  // offer "Factores Maestros", and the Consola's must not offer client screens.
  if (area === 'consola') return fromTree(CONSOLA_NAV, 'Consola');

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
  return [...fromTree(NAV_GROUPS, 'Portal Cliente'), ...fromSettings].filter((entry) => {
    if (seen.has(entry.href)) return false;
    seen.add(entry.href);
    return true;
  });
}

function establecimientos(area: AreaId): SearchEntry[] {
  // The Portal searches its own sostenedor's colegios and nobody else's.
  const pool = area === 'portal' ? colegiosOf(PORTAL_SOSTENEDOR_ID) : COLEGIOS;
  return pool.map((col) => ({
    id: `rbd:${col.rbd}`,
    title: `${col.rbd} - ${col.nombre}`,
    detail: sostenedorById(col.sostenedorId)?.nombre ?? '',
    href: area === 'portal' ? '/resumen' : '/consola',
    kind: 'establecimiento' as const,
    rbd: col.rbd,
    keywords: `${col.nombre} ${col.rbd} ${col.comuna} colegio establecimiento`,
  }));
}

const ENTRIES: Record<AreaId, readonly SearchEntry[]> = {
  portal: [...establecimientos('portal'), ...destinations('portal')],
  consola: [...establecimientos('consola'), ...destinations('consola')],
};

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
export function searchEntries(query: string, area: AreaId, limit = 8): readonly SearchEntry[] {
  const entries = ENTRIES[area];
  const needle = fold(query.trim());
  if (!needle) return entries.slice(0, limit);

  const scored: { entry: SearchEntry; score: number }[] = [];

  for (const entry of entries) {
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
