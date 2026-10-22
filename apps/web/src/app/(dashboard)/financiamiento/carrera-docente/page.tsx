import type { Metadata } from 'next';
import { OutsideCartera } from '@/components/subvencion/outside-cartera';

export const metadata: Metadata = { title: 'Carrera Docente — Numerus Verify' };

export default function Page() {
  return (
    <OutsideCartera
      code="Carrera Docente"
      title="Carrera Docente"
      what="Asignación por tramo profesional de cada docente, según el Registro Público Docente."
    />
  );
}
