import type { Metadata } from 'next';
import { ScopedSubvencion } from '@/components/subvencion/scoped-subvencion';

export const metadata: Metadata = { title: 'Aporte por Gratuidad — Numerus Verify' };

export default function Page() {
  return <ScopedSubvencion slug="gratuidad" />;
}
