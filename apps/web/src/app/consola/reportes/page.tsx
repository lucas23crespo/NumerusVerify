import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Reportes — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Reportes']}
        title="Reportes"
        subtitle="Reportes internos de operación, cartera y uso de la plataforma."
      />
      <NotDesignedYet
        title="Reportes"
        what="Reportes internos de operación, cartera y uso de la plataforma."
      />
    </>
  );
}
