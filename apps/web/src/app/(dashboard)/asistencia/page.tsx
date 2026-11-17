import type { Metadata } from 'next';
import { AsistenciaScreen } from '@/components/asistencia/asistencia-screen';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Asistencia — Numerus Verify' };

/**
 * Asistencia — the dato every financing figure rests on. Real and SIGE side by
 * side but never merged, read for the colegio chosen in the rail.
 */
export default function AsistenciaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Asistencia']}
        title="Asistencia"
        subtitle="Administra el dato de asistencia — base de todos los cálculos de financiamiento."
      />
      <AsistenciaScreen />
    </>
  );
}
