import type { Metadata } from 'next';
import { CatalogueScreenView } from '@/components/consola/catalogue-screen';
import { FACTORES_SCREEN } from '@/lib/consola-catalogos';

export const metadata: Metadata = { title: 'Factores Maestros — Consola Numerus Verify' };

export default function FactoresPage() {
  return <CatalogueScreenView screen={FACTORES_SCREEN} />;
}
