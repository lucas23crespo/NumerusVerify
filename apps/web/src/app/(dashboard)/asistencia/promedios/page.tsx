import type { Metadata } from 'next';
import { PromediosScreen } from '@/components/asistencia/promedios-screen';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Promedios — Numerus Verify' };

/**
 * How Real attendance becomes the average the calculation uses — where most
 * disputes start, so every step is shown (CLAUDE.md rule #5).
 */
export default function PromediosPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Asistencia', 'Promedios']}
        title="Promedios"
        subtitle="Cómo se transforma tu asistencia en el promedio que usa Verify para calcular tu financiamiento."
      />
      <PromediosScreen />
    </>
  );
}
