import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Objetivos y KPI — Numerus Verify' };

export default function PlanificacionObjetivosPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Planificación', 'Objetivos y KPI']}
        title="Objetivos y KPI"
      />
      <NotDesignedYet
        title="Objetivos y KPI"
        what="Los objetivos del período y los indicadores con que se miden."
      />
    </>
  );
}
