import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Redes y permisos — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Auditoria', 'Redes y permisos']}
        title="Redes y permisos"
        subtitle="Redes de establecimientos y qué puede ver cada rol."
      />
      <NotDesignedYet
        title="Redes y permisos"
        what="Redes de establecimientos y qué puede ver cada rol."
      />
    </>
  );
}
