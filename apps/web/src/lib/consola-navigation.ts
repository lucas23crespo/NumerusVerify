/**
 * The navigation tree for the Consola — Numerus Verify's internal back-office.
 *
 * This is a SEPARATE AREA from the client Portal, not another section of it.
 * The mockups are explicit about that in three ways: a different badge under
 * the wordmark, a different breadcrumb root (`GOBIERNO NORMATIVO / …` and
 * `CLIENTES / …` against `PORTAL CLIENTE / …`), and a different audience — the
 * Portal belongs to a sostenedor's finance lead, the Consola to Numerus staff
 * governing the calculation model across every client.
 *
 * So it keeps its own route group, its own shell and this tree. Mixing them
 * would put "Factores Maestros" one keystroke away from a client who must never
 * see it.
 *
 * SHAPE: deliberately the same `NavGroup { label, items }` as `navigation.ts`.
 * The mockup draws this as nine collapsible accordions, but the two sidebars
 * then looked like two different products — and they are two areas of one. The
 * nine accordions flatten to five labelled sections of icon rows, which is what
 * the Portal rail already is, so both areas read as the same application.
 */

import type { NavIcon } from './navigation';

export type ConsolaNavItem = {
  label: string;
  href: string;
  hasMockup: boolean;
  icon: NavIcon;
};

export type ConsolaNavGroup = {
  label: string;
  items: ConsolaNavItem[];
};

export const CONSOLA_NAV: ConsolaNavGroup[] = [
  {
    label: 'Panel',
    items: [{ label: 'Control General', href: '/consola', hasMockup: false, icon: 'home' }],
  },
  {
    label: 'Clientes',
    items: [
      { label: 'Cartera Verify', href: '/consola/clientes', hasMockup: true, icon: 'schools' },
      {
        label: 'Sostenedores',
        href: '/consola/clientes/sostenedores',
        hasMockup: false,
        icon: 'users',
      },
      { label: 'Colegios', href: '/consola/clientes/colegios', hasMockup: false, icon: 'schools' },
      { label: 'Suscripciones', href: '/consola/suscripciones', hasMockup: true, icon: 'card' },
      { label: 'Facturación', href: '/consola/facturacion', hasMockup: false, icon: 'card' },
    ],
  },
  {
    label: 'Gobierno normativo',
    items: [
      { label: 'Centro de Control', href: '/consola/normativo', hasMockup: true, icon: 'home' },
      { label: 'Factores', href: '/consola/normativo/factores', hasMockup: true, icon: 'grant' },
      // The sidebar mockup names "Reglas de Negocio" and "Reglas de Promedio"
      // as two entries, but serves both from one screen with a tab between
      // them. One route with the tabs is what was actually drawn.
      { label: 'Reglas', href: '/consola/normativo/reglas', hasMockup: true, icon: 'audits' },
      {
        label: 'Parámetros',
        href: '/consola/normativo/parametros',
        hasMockup: true,
        icon: 'settings',
      },
      {
        label: 'Versionado',
        href: '/consola/normativo/versionado',
        hasMockup: true,
        icon: 'layers',
      },
      { label: 'QA y Validación', href: '/consola/normativo/qa', hasMockup: true, icon: 'shield' },
      {
        label: 'Trazabilidad',
        href: '/consola/normativo/trazabilidad',
        hasMockup: true,
        icon: 'projections',
      },
    ],
  },
  {
    label: 'Sistema',
    items: [
      {
        label: 'Validación Interna',
        href: '/consola/validacion',
        hasMockup: false,
        icon: 'audits',
      },
      { label: 'Integraciones', href: '/consola/integraciones', hasMockup: false, icon: 'plug' },
      { label: 'Reportes', href: '/consola/reportes', hasMockup: false, icon: 'reports' },
    ],
  },
  {
    label: 'Auditoría',
    items: [
      {
        label: 'Usuarios internos',
        href: '/consola/auditoria/usuarios',
        hasMockup: false,
        icon: 'users',
      },
      {
        label: 'Redes y permisos',
        href: '/consola/auditoria/permisos',
        hasMockup: false,
        icon: 'layers',
      },
      {
        label: 'Configuración',
        href: '/consola/auditoria/configuracion',
        hasMockup: false,
        icon: 'settings',
      },
      {
        label: 'Seguridad',
        href: '/consola/auditoria/seguridad',
        hasMockup: false,
        icon: 'shield',
      },
    ],
  },
];

/**
 * Whether a Consola entry is the current page.
 *
 * Exact match, unlike the Portal's `isActive`. This tree nests three levels
 * deep and shares prefixes — `/consola` is a real destination and also the
 * prefix of every other route, `/consola/clientes` is both a page and the
 * parent of `/consola/clientes/[id]`, and `/consola/normativo` is both a page
 * and the parent of six more. A `startsWith` test would light up half the rail
 * on every screen.
 *
 * The one exception is a detail route under a list: a ficha keeps "Cartera
 * Verify" lit, because that is where you came from and where "back" goes.
 */
export function isConsolaActive(href: string, pathname: string): boolean {
  if (pathname === href) return true;
  if (href === '/consola/clientes') return pathname.startsWith('/consola/clientes/');
  return false;
}
