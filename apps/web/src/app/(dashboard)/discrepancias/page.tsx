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
        subtitle="Casos clasificados fuera de tolerancia, pendientes de que un Auditor los revise y firme."
      />
      <NotDesignedYet
        title="Discrepancias"
        what="Casos clasificados fuera de tolerancia, pendientes de que un Auditor los revise y firme."
      />
    </>
  );
}
