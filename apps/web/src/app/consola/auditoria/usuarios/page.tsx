import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Usuarios internos — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Auditoria', 'Usuarios internos']}
        title="Usuarios internos"
        subtitle="Cuentas del equipo Numerus con acceso a la consola y su rol."
      />
      <NotDesignedYet
        title="Usuarios internos"
        what="Cuentas del equipo Numerus con acceso a la consola y su rol."
      />
    </>
  );
}
