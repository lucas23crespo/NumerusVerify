import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Sostenedores — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Clientes', 'Sostenedores']}
        title="Sostenedores"
        subtitle="Listado de sostenedores con sus establecimientos, planes y estado de licencia."
      />
      <NotDesignedYet
        title="Sostenedores"
        what="Listado de sostenedores con sus establecimientos, planes y estado de licencia."
      />
    </>
  );
}
