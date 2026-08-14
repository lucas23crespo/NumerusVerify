import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Colegios — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Clientes', 'Colegios']}
        title="Colegios"
        subtitle="Listado de establecimientos de toda la cartera, con RBD, régimen y sostenedor."
      />
      <NotDesignedYet
        title="Colegios"
        what="Listado de establecimientos de toda la cartera, con RBD, régimen y sostenedor."
      />
    </>
  );
}
