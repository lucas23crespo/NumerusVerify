import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Discrepancias — Numerus Verify' };

export default function DiscrepanciasPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Panel', 'Discrepancias']}
        title="Discrepancias"
        subtitle="Diferencias de pago fuera de tolerancia, con la evidencia para decidir si reclamar."
      />
      <NotDesignedYet
        title="Discrepancias"
        what="Diferencias de pago fuera de tolerancia, con la evidencia para decidir si reclamar."
      />
    </>
  );
}
