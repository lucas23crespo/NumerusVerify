import type { Metadata } from 'next';
import { CatalogueScreenView } from '@/components/consola/catalogue-screen';
import { REGLAS_SCREEN } from '@/lib/consola-catalogos';

export const metadata: Metadata = { title: 'Reglas Maestras — Consola Numerus Verify' };

export default function ReglasPage() {
  return <CatalogueScreenView screen={REGLAS_SCREEN} />;
}
