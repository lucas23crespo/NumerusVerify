import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Plan de Acción — Numerus Verify' };

export default function PlanificacionPlanDeAccionPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Planificación', 'Plan de Acción']}
        title="Plan de Acción"
      />
      <NotDesignedYet
        title="Plan de Acción"
        what="Las acciones comprometidas para alcanzar los objetivos del período."
      />
    </>
  );
}
