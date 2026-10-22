import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Configuración — Consola Numerus Verify' };

export default function Page() {
  return (
    <>
      <PageHeader
        breadcrumb={['Consola', 'Administración', 'Configuración']}
        title="Configuración"
        subtitle="Ajustes globales de la plataforma."
      />
      <NotDesignedYet title="Configuración" what="Ajustes globales de la plataforma." />
    </>
  );
}
