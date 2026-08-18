import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { OTROS_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Otros — Numerus Verify' };

export default function OtrosPage() {
  return <SubvencionScreenView screen={OTROS_SCREEN} />;
}
