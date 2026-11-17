import type { Metadata } from 'next';
import { ScopedSubvencion } from '@/components/subvencion/scoped-subvencion';

export const metadata: Metadata = { title: 'Carrera Docente — Numerus Verify' };

export default function Page() {
  return <ScopedSubvencion slug="carrera-docente" />;
}
