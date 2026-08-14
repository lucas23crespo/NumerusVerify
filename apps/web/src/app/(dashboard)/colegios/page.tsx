import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Colegios — Numerus Verify' };

export default function ColegiosPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Sistema', 'Colegios']}
        title="Colegios"
        subtitle="Padrón de establecimientos por RBD y su sostenedor."
      />
      <NotDesignedYet title="Colegios" what="Padrón de establecimientos por RBD y su sostenedor." />
    </>
  );
}
