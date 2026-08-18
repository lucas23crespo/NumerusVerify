import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { SNED_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'SNED — Numerus Verify' };

export default function SnedPage() {
  return <SubvencionScreenView screen={SNED_SCREEN} />;
}
