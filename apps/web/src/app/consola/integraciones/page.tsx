import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Integraciones — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Integraciones']}
        title="Integraciones"
        subtitle="Estado de las conexiones con SIGE, Elev y Numerus Finanzas a nivel de plataforma."
      />
      <NotDesignedYet
        title="Integraciones"
        what="Estado de las conexiones con SIGE, Elev y Numerus Finanzas a nivel de plataforma."
      />
    </>
  );
}
