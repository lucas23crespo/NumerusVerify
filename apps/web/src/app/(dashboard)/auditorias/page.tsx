import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Auditorías — Numerus Verify' };

export default function AuditoriasPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Panel', 'Auditorías']}
        title="Auditorías"
        subtitle="Listado de ejecuciones de cálculo por establecimiento y periodo, con su estado y resultado."
      />
      <NotDesignedYet
        title="Auditorías"
        what="Listado de ejecuciones de cálculo por establecimiento y periodo, con su estado y resultado."
      />
    </>
  );
}
