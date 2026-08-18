import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { BASE_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Subvención Base — Numerus Verify' };

export default function BasePage() {
  return <SubvencionScreenView screen={BASE_SCREEN} />;
}
