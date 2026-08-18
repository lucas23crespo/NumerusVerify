import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Resumen Ejecutivo — Numerus Verify' };

export default function PlanificacionPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Planificación', 'Resumen Ejecutivo']}
        title="Resumen Ejecutivo"
      />
      <NotDesignedYet
        title="Resumen Ejecutivo"
        what="La pantalla madre de Planificación — la capa de lectura sobre ingresos, gastos, asistencia y objetivos."
      />
    </>
  );
}
