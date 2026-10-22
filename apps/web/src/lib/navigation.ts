/**
 * The single source of truth for the Portal Cliente's navigation tree.
 *
 * The tree is an accordion of seven groups. Four of them are a single
 * destination and navigate straight from the header (Resumen, Simulación,
 * Reportes, Configuración); the other three open to reveal their children.
 * That shape comes from the mockups, which build it out of `div`s with
 * `cursor: pointer` and no `href` at all — see `sidebar-rail.tsx` for why this
 * module carries real routes instead.
 *
 * `hasMockup: false` marks a destination the CEO's mockups never drew. Those
 * routes still exist — a demo that dead-ends on a 404 is worse than one that
 * says plainly which screens are not designed yet.
 *
 * Four routes from the previous tree — `/auditorias`, `/discrepancias`,
 * `/colegios` and `/carga-asistencia` — have no home in this IA. They are
 * deliberately absent here and still served: reachable by URL and through
 * search, just not listed. Deleting work because the nav moved is not a
 * refactor.
 */

import { auditSummary, colegiosOf, PORTAL_SOSTENEDOR_ID } from './cartera';

/**
 * Which glyph the sidebar draws for an entry. A key rather than a component:
 * this module is plain `.ts` and holds no JSX, so the mapping lives in
 * `nav-icons.tsx`. Optional — accordion children and the settings
 * sub-navigation render text only.
 */
export type NavIcon =
  | 'home'
  | 'audits'
  | 'discrepancies'
  | 'projections'
  | 'grant'
  | 'upload'
  | 'schools'
  | 'reports'
  | 'settings'
  | 'planning'
  | 'simulation'
  // Added for the Consola rail, which needs a wider vocabulary than the
  // Portal's. Shared here rather than forked so the two rails cannot drift
  // into using different glyphs for the same idea.
  | 'users'
  | 'card'
  | 'shield'
  | 'plug'
  | 'layers'
  | 'money'
  | 'log';

export type NavItem = {
  label: string;
  href: string;
  hasMockup: boolean;
  icon?: NavIcon;
  /**
   * A count that needs attention (e.g. open discrepancies). Drawn as a badge on
   * the expanded rail and as a dot on the collapsed one, and always repeated in
   * the accessible name — never colour alone.
   */
  badge?: number;
};

/**
 * A group in the accordion.
 *
 * `href` and `items` are the two shapes, and exactly one of them is set: a
 * group either *is* a destination or *contains* them. The sidebar branches on
 * `items` being present, so a group with both would silently render as a
 * header and lose its own route.
 */
export type NavGroup = {
  label: string;
  icon: NavIcon;
  href?: string;
  items?: NavItem[];
  hasMockup?: boolean;
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Resumen',
    icon: 'home',
    href: '/resumen',
    hasMockup: true,
  },
  {
    label: 'Asistencia',
    icon: 'upload',
    items: [
      { label: 'Asistencia', href: '/asistencia', hasMockup: true },
      { label: 'Promedios', href: '/asistencia/promedios', hasMockup: true },
      { label: 'Proyección', href: '/asistencia/proyeccion', hasMockup: true },
    ],
  },
  {
    label: 'Financiamiento',
    icon: 'money',
    items: [
      // The ten per-subvención screens hang beneath this route rather than
      // beside it, so `isActive` keeps "Mi Financiamiento" lit while the user
      // is inside any one of them. See `SUBVENCION_TABS` for the selector.
      { label: 'Mi Financiamiento', href: '/financiamiento', hasMockup: true },
      {
        label: 'Verify vs MINEDUC',
        href: '/verify-mineduc',
        hasMockup: false,
        // Derived from the same fixtures the Home reads, so the badge and the
        // "Requieren tu atención" card can never disagree.
        badge: auditSummary(colegiosOf(PORTAL_SOSTENEDOR_ID)).discrepancias,
      },
      { label: 'Proyección Financiera', href: '/proyeccion-financiera', hasMockup: false },
    ],
  },
  {
    label: 'Simulación',
    icon: 'simulation',
    href: '/simulacion',
    hasMockup: false,
  },
  {
    label: 'Planificación',
    icon: 'planning',
    items: [
      { label: 'Resumen Ejecutivo', href: '/planificacion', hasMockup: false },
      { label: 'Ingresos', href: '/planificacion/ingresos', hasMockup: false },
      { label: 'Gastos', href: '/planificacion/gastos', hasMockup: false },
      { label: 'Asistencia', href: '/planificacion/asistencia', hasMockup: false },
      { label: 'Objetivos y KPI', href: '/planificacion/objetivos', hasMockup: false },
      { label: 'Plan de Acción', href: '/planificacion/plan-de-accion', hasMockup: false },
      { label: 'Calendario de Hitos', href: '/planificacion/calendario', hasMockup: false },
    ],
  },
  {
    label: 'Reportes',
    icon: 'reports',
    href: '/reportes',
    hasMockup: true,
  },
  {
    label: 'Configuración',
    icon: 'settings',
    href: '/configuracion',
    hasMockup: false,
  },
];

/** The settings sub-navigation, taken from the `subnav` block of the mockups. */
export const SETTINGS_NAV: NavItem[] = [
  { label: 'General', href: '/configuracion/general', hasMockup: false },
  { label: 'Notificaciones', href: '/configuracion/notificaciones', hasMockup: true },
  { label: 'Usuarios y roles', href: '/configuracion/usuarios', hasMockup: false },
  { label: 'Integraciones', href: '/configuracion/integraciones', hasMockup: false },
  { label: 'Seguridad', href: '/configuracion/seguridad', hasMockup: true },
  { label: 'Facturación', href: '/configuracion/facturacion', hasMockup: false },
];

export const INTEGRATIONS_NAV: NavItem[] = [
  { label: 'SIGE', href: '/configuracion/integraciones/sige', hasMockup: true },
  { label: 'Elev Educación', href: '/configuracion/integraciones/elev', hasMockup: true },
  { label: 'Numerus Finanzas', href: '/configuracion/integraciones/finanzas', hasMockup: true },
];

/**
 * A sidebar entry stays highlighted while the user is anywhere beneath it, so
 * "Mi Financiamiento" keeps its active state on `/financiamiento/sep`.
 *
 * Matching is on full path segments rather than `startsWith` on the raw string,
 * or `/asistencia` would also claim `/asistencia-historica` — a bug that only
 * shows up the day someone adds that route.
 */
export function isActive(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Whether an accordion group should be open.
 *
 * Open when the current route is inside it, so arriving on a deep link never
 * leaves the user looking at a rail that does not show where they are.
 */
export function isGroupActive(
  group: NavGroup,
  pathname: string,
  match: (href: string, pathname: string) => boolean = isActive,
): boolean {
  if (group.href) return match(group.href, pathname);
  return (group.items ?? []).some((item) => match(item.href, pathname));
}

/** The one route a group resolves to on the collapsed rail: its own, or its first child's. */
export function groupHref(group: NavGroup): string {
  return group.href ?? group.items?.[0]?.href ?? '/';
}

/** Total badge count under a group, for the collapsed rail's dot. */
export function groupBadge(group: NavGroup): number {
  return (group.items ?? []).reduce((acc, item) => acc + (item.badge ?? 0), 0);
}
