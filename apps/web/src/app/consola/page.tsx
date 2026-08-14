import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Control General — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Control General']}
        title="Control General"
        subtitle="Vista general de la operación de Numerus Verify: estado de la plataforma, cartera y modelo normativo."
      />
      <NotDesignedYet
        title="Control General"
        what="Vista general de la operación de Numerus Verify: estado de la plataforma, cartera y modelo normativo."
      />
    </>
  );
}
