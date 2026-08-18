import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Gastos — Numerus Verify' };

export default function PlanificacionGastosPage() {
  return (
    <>
      <PageHeader breadcrumb={['Portal Cliente', 'Planificación', 'Gastos']} title="Gastos" />
      <NotDesignedYet title="Gastos" what="El workspace de gastos planificados del sostenedor." />
    </>
  );
}
