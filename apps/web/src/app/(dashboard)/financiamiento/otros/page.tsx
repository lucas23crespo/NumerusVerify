import type { Metadata } from 'next';
import { OutsideCartera } from '@/components/subvencion/outside-cartera';

export const metadata: Metadata = { title: 'Otros — Numerus Verify' };

export default function Page() {
  return (
    <OutsideCartera
      code="Otros"
      title="Otros"
      what="Componentes menores agrupados que no tienen pantalla propia."
    />
  );
}
