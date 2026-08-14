import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Facturación — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Facturación']}
        title="Facturación"
        subtitle="Emisión y seguimiento de facturas por suscripción Verify."
      />
      <NotDesignedYet
        title="Facturación"
        what="Emisión y seguimiento de facturas por suscripción Verify."
      />
    </>
  );
}
