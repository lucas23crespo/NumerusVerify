import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { CARRERA_DOCENTE_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Carrera Docente — Numerus Verify' };

export default function CarreraDocentePage() {
  return <SubvencionScreenView screen={CARRERA_DOCENTE_SCREEN} />;
}
