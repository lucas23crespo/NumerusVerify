import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Roles — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Administración', 'Roles']}
        title="Roles"
        subtitle="Roles de la Consola (Administrador General, Asesor Normativo, Analista SEP/PIE/FICOM, Soporte Numerus) y la cartera que ve cada uno."
      />
      <NotDesignedYet
        title="Roles"
        what="Roles de la Consola (Administrador General, Asesor Normativo, Analista SEP/PIE/FICOM, Soporte Numerus) y la cartera que ve cada uno."
      />
    </>
  );
}
