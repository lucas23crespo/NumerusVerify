import type { Metadata } from 'next';
import { SubvencionScreenView } from '@/components/subvencion/subvencion-screen';
import { PRO_RETENCION_SCREEN } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Pro-Retención — Numerus Verify' };

export default function ProRetencionPage() {
  return <SubvencionScreenView screen={PRO_RETENCION_SCREEN} />;
}
