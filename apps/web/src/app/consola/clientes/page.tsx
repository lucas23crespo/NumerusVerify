import type { Metadata } from 'next';
import { CarteraScreen } from '@/components/consola/cartera-screen';
import { PageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Cartera Verify — Consola Numerus Verify' };

/**
 * Cartera Verify — every sostenedor of the role's cartera. The name links to
 * the ficha; the rest of the row stays selectable, because copying an MRR out
 * of this table is a thing people actually do.
 */
export default function CarteraPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', 'Cartera Verify']}
        title="Cartera Verify"
        subtitle="Sostenedores de tu cartera: colegios, discrepancias, licencias y estado comercial."
        action={<Button variant="primary">+ Nuevo cliente</Button>}
      />
      <CarteraScreen />
    </>
  );
}
