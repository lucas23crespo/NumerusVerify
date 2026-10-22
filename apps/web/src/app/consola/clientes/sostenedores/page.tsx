import type { Metadata } from 'next';
import { SostenedoresScreen } from '@/components/consola/cartera-tables';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Sostenedores — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', 'Sostenedores']}
        title="Sostenedores"
        subtitle="Cada sostenedor de tu cartera, sumado desde sus propios colegios."
      />
      <SostenedoresScreen />
    </>
  );
}
