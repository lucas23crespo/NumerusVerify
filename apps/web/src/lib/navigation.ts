/**
 * The single source of truth for the dashboard's navigation tree.
 *
 * The mockups repeat the sidebar markup in all nine files, and they disagree
 * with each other (`home.html` has no "Proyecciones" entry, the rest do). This
 * module reconciles them into one tree so the shell renders from data instead
 * of nine hand-maintained copies.
 *
 * `hasMockup: false` marks a destination the CEO's mockups never drew. Those
 * routes still exist — a demo that dead-ends on a 404 is worse than one that
 * says plainly which screens are not designed yet.
 */

/**
 * Which glyph the sidebar draws for an entry. A key rather than a component:
 * this module is plain `.ts` and holds no JSX, so the mapping lives in
 * `sidebar.tsx`. Optional — the settings sub-navigation renders text only.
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
  // Added for the Consola rail, which needs a wider vocabulary than the
  // Portal's. Shared here rather than forked so the two rails cannot drift
  // into using different glyphs for the same idea.
  | 'users'
  | 'card'
  | 'shield'
  | 'plug'
  | 'layers';

export type NavItem = {
  label: string;
  href: string;
  hasMockup: boolean;
  icon?: NavIcon;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Panel',
    items: [
      { label: 'Home', href: '/dashboard', hasMockup: true, icon: 'home' },
      { label: 'Auditorías', href: '/auditorias', hasMockup: false, icon: 'audits' },
      { label: 'Discrepancias', href: '/discrepancias', hasMockup: false, icon: 'discrepancies' },
      { label: 'Proyecciones', href: '/proyecciones', hasMockup: true, icon: 'projections' },
    ],
  },
  {
    label: 'Subvenciones',
    items: [
      { label: 'SEP', href: '/sep', hasMockup: true, icon: 'grant' },
      { label: 'PIE', href: '/pie', hasMockup: true, icon: 'grant' },
      { label: 'FICOM', href: '/ficom', hasMockup: false, icon: 'grant' },
      // Two attendance destinations, deliberately: `/asistencia` is the manager
      // — what the period holds, Real vs SIGE, what is blocking the close —
      // and `/carga-asistencia` is the narrower upload flow that feeds it.
      { label: 'Asistencia', href: '/asistencia', hasMockup: true, icon: 'upload' },
      { label: 'Carga de asistencia', href: '/carga-asistencia', hasMockup: true, icon: 'upload' },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { label: 'Colegios', href: '/colegios', hasMockup: false, icon: 'schools' },
      { label: 'Reportes', href: '/reportes', hasMockup: true, icon: 'reports' },
      {
        label: 'Configuración',
        href: '/configuracion/general',
        hasMockup: false,
        icon: 'settings',
      },
    ],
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
 * "Configuración" keeps its active state on `/configuracion/seguridad`.
 *
 * `/` needs no special case any more: it is the sign-in screen, which lives
 * outside the dashboard shell and has no sidebar entry to highlight.
 */
export function isActive(href: string, pathname: string): boolean {
  const section = href.split('/').slice(0, 2).join('/');
  return pathname === section || pathname.startsWith(`${section}/`);
}
