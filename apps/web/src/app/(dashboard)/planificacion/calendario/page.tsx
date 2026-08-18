import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Calendario de Hitos — Numerus Verify' };

export default function PlanificacionCalendarioPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Planificación', 'Calendario de Hitos']}
        title="Calendario de Hitos"
      />
      <NotDesignedYet
        title="Calendario de Hitos"
        what="Los hitos del año escolar y su estado de avance."
      />
    </>
  );
}
