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

export type NavItem = {
  label: string;
  href: string;
  hasMockup: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Panel',
    items: [
      { label: 'Home', href: '/', hasMockup: true },
      { label: 'Auditorías', href: '/auditorias', hasMockup: false },
      { label: 'Discrepancias', href: '/discrepancias', hasMockup: false },
      { label: 'Proyecciones', href: '/proyecciones', hasMockup: true },
    ],
  },
  {
    label: 'Subvenciones',
    items: [
      { label: 'SEP', href: '/sep', hasMockup: false },
      { label: 'PIE', href: '/pie', hasMockup: false },
      { label: 'FICOM', href: '/ficom', hasMockup: false },
      { label: 'Carga de asistencia', href: '/carga-asistencia', hasMockup: true },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { label: 'Colegios', href: '/colegios', hasMockup: false },
      { label: 'Reportes', href: '/reportes', hasMockup: true },
      { label: 'Configuración', href: '/configuracion/general', hasMockup: false },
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
 * `/` is exact-matched — every route starts with it.
 */
export function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  const section = href.split('/').slice(0, 2).join('/');
  return pathname === section || pathname.startsWith(`${section}/`);
}
