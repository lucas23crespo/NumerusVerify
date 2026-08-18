import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Verify vs MINEDUC — Numerus Verify' };

export default function VerifyMineducPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Financiamiento', 'Verify vs MINEDUC']}
        title="Verify vs MINEDUC"
      />
      <NotDesignedYet
        title="Verify vs MINEDUC"
        what="La conciliación completa entre lo que Verify calcula y lo que el Estado pagó, componente por componente y período por período."
      />
    </>
  );
}
