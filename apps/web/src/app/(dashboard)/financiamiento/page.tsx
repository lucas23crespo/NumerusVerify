import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { MiFinanciamientoScreen } from '@/components/subvencion/mi-financiamiento-screen';

export const metadata: Metadata = { title: 'Mi Financiamiento — Numerus Verify' };

/**
 * The consolidado, landing screen of the Financiamiento group. The ten detail
 * routes hang beneath it, which keeps "Mi Financiamiento" lit in the rail.
 */
export default function MiFinanciamientoPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Financiamiento', 'Mi Financiamiento']}
        title="Mi Financiamiento"
        subtitle="Detalle de cada componente de tu financiamiento — cuánto corresponde y cuánto pagó MINEDUC."
      />
      <MiFinanciamientoScreen />
    </>
  );
}
