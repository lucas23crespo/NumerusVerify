import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Ingresos — Numerus Verify' };

export default function PlanificacionIngresosPage() {
  return (
    <>
      <PageHeader breadcrumb={['Portal Cliente', 'Planificación', 'Ingresos']} title="Ingresos" />
      <NotDesignedYet
        title="Ingresos"
        what="El workspace de ingresos planificados del sostenedor."
      />
    </>
  );
}
