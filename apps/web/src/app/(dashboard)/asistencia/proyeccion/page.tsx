import type { Metadata } from 'next';
import { ProyeccionScreen } from '@/components/asistencia/proyeccion-screen';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Proyección de asistencia — Numerus Verify' };

export default function ProyeccionAsistenciaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Asistencia', 'Proyección']}
        title="Proyección"
        subtitle="Hacia dónde va tu asistencia Real de aquí a diciembre."
      />
      <ProyeccionScreen />
    </>
  );
}
