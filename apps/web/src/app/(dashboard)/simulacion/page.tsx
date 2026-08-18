import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Simulación — Numerus Verify' };

export default function SimulacionPage() {
  return (
    <>
      <PageHeader breadcrumb={['Portal Cliente', 'Simulación']} title="Simulación" />
      <NotDesignedYet
        title="Simulación — What-if Canvas"
        what="El lienzo para simular cambios de matrícula, asistencia o régimen y ver su efecto en el financiamiento antes de tomar la decisión."
      />
    </>
  );
}
