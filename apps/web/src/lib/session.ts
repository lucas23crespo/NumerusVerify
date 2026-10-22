/**
 * Who is signed in, per area — demo values until auth exists.
 *
 * ONE source per area, read by both the sidebar and the topbar avatar. The
 * approved mockup showed "LC" in the rail and "EA" in the topbar; the CEO
 * review flagged it, and two hand-typed users is how that happens.
 *
 * The Portal user is someone from the sostenedor, never Numerus staff; the
 * Consola user carries one of the four Consola roles from the review
 * (Administrador General, Asesor Normativo, Analista SEP/PIE/FICOM, Soporte
 * Numerus). Role language of the Consola ("Auditor") never appears in the
 * Portal.
 */

import type { AreaId } from './tenant';

export type SessionUser = {
  readonly initials: string;
  readonly name: string;
  readonly role: string;
};

export const SESSION_USER: Record<AreaId, SessionUser> = {
  portal: { initials: 'CM', name: 'Carolina Muñoz', role: 'Jefa de Finanzas' },
  consola: { initials: 'LC', name: 'Lucas Crespo', role: 'Analista SEP/PIE/FICOM' },
};
