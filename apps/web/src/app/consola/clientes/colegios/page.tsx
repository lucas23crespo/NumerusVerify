import type { Metadata } from 'next';
import { ColegiosScreen } from '@/components/consola/cartera-tables';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Colegios — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', 'Colegios']}
        title="Colegios"
        subtitle="Todos los colegios de la selección: asistencia Real y SIGE por separado, monto y estado de auditoría."
      />
      <ColegiosScreen />
    </>
  );
}
