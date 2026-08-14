import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'FICOM — Numerus Verify' };

export default function FicomPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Subvenciones', 'FICOM']}
        title="FICOM"
        subtitle="Financiamiento Compartido: copago de las familias y descuento proporcional del Estado."
      />
      <NotDesignedYet
        title="FICOM"
        what="Financiamiento Compartido: copago de las familias y descuento proporcional del Estado."
      />
    </>
  );
}
