import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Asistencia planificada — Numerus Verify' };

export default function PlanificacionAsistenciaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Planificación', 'Asistencia']}
        title="Asistencia planificada"
      />
      <NotDesignedYet
        title="Asistencia"
        what="El workspace de asistencia planificada, distinto del registro real que vive en Asistencia."
      />
    </>
  );
}
