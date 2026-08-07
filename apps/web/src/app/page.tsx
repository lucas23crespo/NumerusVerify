'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Hero } from '@/components/ui/sign-in';
import { SignInPage } from '@/components/ui/sign-in';

/**
 * What the product guarantees, taken from the inviolable rules in CLAUDE.md §2
 * — rule #5 in the headline, rule #6 in the card. Facts about the system, not
 * customer quotes; see the note on `Hero`.
 */
const HERO: Hero = {
  headlineLead: 'Audita',
  headlineRest: 'con evidencia',
  subtitle:
    'Cada monto calculado abre la cadena completa de reglas que lo produjo: qué factor, qué versión de vigencia, qué operación y en qué orden.',
  card: {
    title: 'Sin veredicto automático',
    text: 'El sistema no dictamina que el Estado pagó mal. Calcula, clasifica dentro o fuera de tolerancia, y evidencia la diferencia. La conciliación la aprueba una persona con rol Auditor, y queda registrada en el log inmutable.',
  },
};

/** How long the exit animation runs before the route changes. */
const EXIT_MS = 380;

export default function SignInRoute() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  // The dashboard is the only place this screen goes. Fetching it up front
  // means the exit animation covers the load instead of running before it.
  useEffect(() => {
    router.prefetch('/dashboard');
  }, [router]);

  useEffect(() => {
    if (!leaving) return;
    // Someone who asked for less motion should not be made to wait out an
    // animation that globals.css has already flattened to nothing.
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      router.push('/dashboard');
      return;
    }
    const timer = window.setTimeout(() => router.push('/dashboard'), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, router]);

  return (
    <SignInPage
      title="Bienvenido"
      description="Auditoría y conciliación de subvenciones escolares para Grupo Numerus."
      hero={HERO}
      leaving={leaving}
      onEnter={() => setLeaving(true)}
    />
  );
}
