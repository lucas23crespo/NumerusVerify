/**
 * The navigation tree for the Consola — Numerus Verify's internal back-office.
 *
 * This is a SEPARATE AREA from the client Portal, not another section of it:
 * its own route group, its own tree, its own audience (Numerus staff governing
 * the calculation model across every client). Mixing the trees would put
 * "Factores Maestros" one click away from a client who must never see it
 * (CLAUDE.md §6.4b).
 *
 * SHAPE: the same `NavGroup` as the Portal's `navigation.ts`, so both rails are
 * one component drawing two trees. The ten groups are the ones fixed in the
 * CEO's review of 2026-10-19; accordions stay closed except the active one, so
 * the whole menu fits without scrolling.
 */

import { auditSummary, colegiosOf } from './cartera';
import type { NavGroup } from './navigation';

export const CONSOLA_NAV: NavGroup[] = [
  // A flat item: the Home, whose content adapts to the role.
  { label: 'Control general', icon: 'home', href: '/consola', hasMockup: true },
  {
    label: 'Clientes',
    icon: 'schools',
    items: [
      {
        label: 'Cartera Verify',
        href: '/consola/clientes',
        hasMockup: true,
        // Same fixtures as the Home's "Requieren tu atención" card.
        badge: auditSummary(colegiosOf(null)).discrepancias,
      },
      { label: 'Sostenedores', href: '/consola/clientes/sostenedores', hasMockup: false },
      { label: 'Colegios', href: '/consola/clientes/colegios', hasMockup: false },
    ],
  },
  { label: 'Suscripciones', icon: 'card', href: '/consola/suscripciones', hasMockup: true },
  { label: 'Facturación', icon: 'money', href: '/consola/facturacion', hasMockup: false },
  {
    label: 'Gobierno normativo',
    icon: 'layers',
    items: [
      { label: 'Centro de Control', href: '/consola/normativo', hasMockup: true },
      { label: 'Factores Maestros', href: '/consola/normativo/factores', hasMockup: true },
      // One screen with two tabs in the mockup; each tab has its own route so
      // both entries can be linked to and marked as current.
      { label: 'Reglas de Negocio', href: '/consola/normativo/reglas/negocio', hasMockup: true },
      { label: 'Reglas de Promedio', href: '/consola/normativo/reglas', hasMockup: true },
      { label: 'Parámetros', href: '/consola/normativo/parametros', hasMockup: true },
      { label: 'Versionado', href: '/consola/normativo/versionado', hasMockup: true },
      { label: 'QA y Validación', href: '/consola/normativo/qa', hasMockup: true },
      { label: 'Trazabilidad', href: '/consola/normativo/trazabilidad', hasMockup: true },
    ],
  },
  { label: 'Validación interna', icon: 'audits', href: '/consola/validacion', hasMockup: false },
  { label: 'Integraciones', icon: 'plug', href: '/consola/integraciones', hasMockup: false },
  { label: 'Reportes', icon: 'reports', href: '/consola/reportes', hasMockup: false },
  { label: 'Auditoría', icon: 'log', href: '/consola/auditoria', hasMockup: false },
  {
    label: 'Administración',
    icon: 'settings',
    items: [
      { label: 'Usuarios', href: '/consola/administracion/usuarios', hasMockup: false },
      { label: 'Roles', href: '/consola/administracion/roles', hasMockup: false },
      { label: 'Configuración', href: '/consola/administracion/configuracion', hasMockup: false },
      { label: 'Seguridad', href: '/consola/administracion/seguridad', hasMockup: false },
    ],
  },
];

/**
 * Whether a Consola entry is the current page.
 *
 * Exact match, unlike the Portal's `isActive`: `/consola` is a real destination
 * and also the prefix of every other route, and `/consola/normativo` is both a
 * page and the parent of seven more. A `startsWith` test would light up half
 * the rail on every screen.
 *
 * The one exception is a detail route under a list: a ficha keeps "Cartera
 * Verify" lit, because that is where you came from and where "back" goes.
 */
export function isConsolaActive(href: string, pathname: string): boolean {
  if (pathname === href) return true;
  if (href === '/consola/clientes') {
    return (
      pathname.startsWith('/consola/clientes/') &&
      !pathname.startsWith('/consola/clientes/sostenedores') &&
      !pathname.startsWith('/consola/clientes/colegios')
    );
  }
  return false;
}
