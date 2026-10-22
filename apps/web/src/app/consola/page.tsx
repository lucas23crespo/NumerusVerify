import type { Metadata } from 'next';
import { ConsolaHome } from '@/components/home/consola-home';

export const metadata: Metadata = { title: 'Control general — Consola Numerus Verify' };

/**
 * Control general, the Consola's Home. Reads the role's cartera by default
 * ("Toda mi cartera") and narrows to one sostenedor or colegio from the rail.
 */
export default function ControlGeneralPage() {
  return <ConsolaHome />;
}
