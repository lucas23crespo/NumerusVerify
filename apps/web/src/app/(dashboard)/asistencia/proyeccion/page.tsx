import type { Metadata } from 'next';
import Link from 'next/link';
import { ProyeccionScreen } from '@/components/asistencia/proyeccion-screen';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Proyección — Numerus Verify' };

export default function ProyeccionAsistenciaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Asistencia', 'Proyección']}
        title="Proyección"
        subtitle="Workspace de supuestos y escenarios — nunca modifica las fórmulas oficiales, solo los inputs."
        action={
          <Link
            href="/reportes"
            className="inline-flex items-center rounded-[24px] border border-border bg-surface px-4 py-2.5 text-[14px] font-medium whitespace-nowrap text-text transition-colors hover:bg-surface-hover"
          >
            Generar reporte
          </Link>
        }
      />
      <ProyeccionScreen />
    </>
  );
}
