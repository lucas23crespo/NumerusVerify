import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { GRATUIDAD_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Aporte por Gratuidad — Numerus Verify' };

export default function GratuidadPage() {
  return <SubvencionScreenView screen={GRATUIDAD_SCREEN} />;
}
