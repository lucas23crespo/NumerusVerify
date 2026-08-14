import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { PIE_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'PIE — Numerus Verify' };

export default function PiePage() {
  return <SubvencionScreenView screen={PIE_SCREEN} />;
}
