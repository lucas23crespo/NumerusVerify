import type { Metadata } from 'next';
import { PortalHome } from '@/components/home/portal-home';

export const metadata: Metadata = { title: 'Resumen — Numerus Verify' };

/**
 * The Portal Cliente's Home, for the sostenedor (CEO review, 2026-10-19).
 * Everything on it is derived from the scope chosen in the rail, so picking a
 * colegio recalculates the whole screen.
 */
export default function ResumenPage() {
  return <PortalHome />;
}
