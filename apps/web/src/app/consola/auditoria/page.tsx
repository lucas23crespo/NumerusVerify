import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Auditoría — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Auditoría']}
        title="Auditoría"
        subtitle="Log de auditoría inmutable, encadenado por hash: quién hizo qué, cuándo y sobre qué dato."
      />
      <NotDesignedYet
        title="Auditoría"
        what="Log de auditoría inmutable, encadenado por hash: quién hizo qué, cuándo y sobre qué dato."
      />
    </>
  );
}
