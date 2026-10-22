import type { Metadata } from 'next';
import { ScopedSubvencion } from '@/components/subvencion/scoped-subvencion';

export const metadata: Metadata = { title: 'Subvención Base — Numerus Verify' };

export default function Page() {
  return <ScopedSubvencion slug="base" />;
}
