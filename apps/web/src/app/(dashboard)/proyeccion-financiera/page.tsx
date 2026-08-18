import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Proyección Financiera — Numerus Verify' };

export default function ProyeccionFinancieraPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Financiamiento', 'Proyección Financiera']}
        title="Proyección Financiera"
      />
      <NotDesignedYet
        title="Proyección Financiera"
        what="La proyección del financiamiento a 12 meses, con sus supuestos y escenarios."
      />
    </>
  );
}
