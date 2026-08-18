import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { MANTENIMIENTO_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Mantenimiento — Numerus Verify' };

export default function MantenimientoPage() {
  return <SubvencionScreenView screen={MANTENIMIENTO_SCREEN} />;
}
