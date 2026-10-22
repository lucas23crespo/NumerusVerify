import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Seguridad — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Administración', 'Seguridad']}
        title="Seguridad"
        subtitle="Registro de accesos, sesiones y políticas de seguridad de la consola."
      />
      <NotDesignedYet
        title="Seguridad"
        what="Registro de accesos, sesiones y políticas de seguridad de la consola."
      />
    </>
  );
}
