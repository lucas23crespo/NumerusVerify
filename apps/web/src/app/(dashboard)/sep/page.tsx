import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'SEP — NumerusNexos' };

export default function SepPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Subvenciones', 'SEP']}
        title="SEP"
        subtitle="Subvención Escolar Preferencial: factores por tramo, alumnos prioritarios y preferentes."
      />
      <NotDesignedYet
        title="SEP"
        what="Subvención Escolar Preferencial: factores por tramo, alumnos prioritarios y preferentes."
      />
    </>
  );
}
