import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { SEP_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'SEP — Numerus Verify' };

export default function SepPage() {
  return <SubvencionScreenView screen={SEP_SCREEN} />;
}
