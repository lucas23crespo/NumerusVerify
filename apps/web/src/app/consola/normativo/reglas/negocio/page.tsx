import type { Metadata } from 'next';
import { CatalogueScreenView } from '@/components/consola/catalogue-screen';
import { REGLAS_SCREEN } from '@/lib/consola-catalogos';

export const metadata: Metadata = { title: 'Reglas de Negocio — Consola Numerus Verify' };

export default function ReglasNegocioPage() {
  return <CatalogueScreenView screen={REGLAS_SCREEN} activeTab={1} />;
}
