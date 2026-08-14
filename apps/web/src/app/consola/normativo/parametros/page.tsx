import type { Metadata } from 'next';
import { CatalogueScreenView } from '@/components/consola/catalogue-screen';
import { PARAMETROS_SCREEN } from '@/lib/consola-catalogos';

export const metadata: Metadata = { title: 'Parámetros Maestros — Consola Numerus Verify' };

export default function ParametrosPage() {
  return <CatalogueScreenView screen={PARAMETROS_SCREEN} />;
}
