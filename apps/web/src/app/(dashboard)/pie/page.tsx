import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'PIE — NumerusNexos' };

export default function PiePage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Subvenciones', 'PIE']}
        title="PIE"
        subtitle="Programa de Integración Escolar: alumnos con necesidades educativas especiales."
      />
      <NotDesignedYet
        title="PIE"
        what="Programa de Integración Escolar: alumnos con necesidades educativas especiales."
      />
    </>
  );
}
