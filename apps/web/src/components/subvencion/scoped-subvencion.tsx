'use client';

import { useTenantScope } from '@/components/shell/tenant-context';
import { buildSubvencionScreen, type SubvencionSlug } from '@/lib/subvencion-builder';
import { scopedColegios } from '@/lib/tenant';
import { SubvencionScreenView } from './subvencion-screen';

/**
 * A per-subvención screen for the colegio chosen in the rail: the screen is
 * rebuilt from the demo cartera on every scope change, so its totals are the
 * same numbers as Mi Financiamiento and the Resumen.
 */
export function ScopedSubvencion({ slug }: { slug: SubvencionSlug }) {
  const { scope } = useTenantScope();
  return <SubvencionScreenView screen={buildSubvencionScreen(slug, scopedColegios(scope))} />;
}
