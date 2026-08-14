import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Validación Interna — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Validación Interna']}
        title="Validación Interna"
        subtitle="Revisión interna de cálculos antes de publicarlos a los clientes."
      />
      <NotDesignedYet
        title="Validación Interna"
        what="Revisión interna de cálculos antes de publicarlos a los clientes."
      />
    </>
  );
}
