import Link from 'next/link';
import { Card } from './card';
import { ArrowRightIcon } from './icons';

/**
 * Shown on the sidebar destinations the mockups never drew.
 *
 * These routes exist so the prototype's navigation is complete — clicking
 * "Discrepancias" during a demo must not 404. Saying "no está diseñada"
 * plainly is the honest option: inventing a screen here would put numbers on
 * screen that no mockup and no legal rule backs (CLAUDE.md §6.3).
 */
export function NotDesignedYet({
  title,
  what,
  reference = 'docs/11-inventario-funcional.md',
}: {
  title: string;
  what: string;
  reference?: string;
}) {
  return (
    <Card className="flex flex-col items-start gap-4 px-9 py-12">
      <p className="rounded-capsule border border-state-pending/30 bg-state-pending/12 px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-state-pending">
        Pantalla sin diseñar
      </p>
      <h2 className="font-display text-2xl font-semibold text-text-strong">{title}</h2>
      <p className="max-w-xl text-sm leading-relaxed text-text-muted">{what}</p>
      <p className="max-w-xl text-sm leading-relaxed text-text-muted">
        Este destino existe en el menú de los mockups, pero ninguno de los nueve HTML entregados la
        dibuja. La ruta está creada para que la navegación de la demo sea completa.
      </p>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/30">{reference}</p>
      <Link
        href="/dashboard"
        className="mt-2 inline-flex items-center gap-2 rounded-control border border-border bg-white/4 px-4 py-2.5 text-[13px] font-medium text-text transition-colors outline-none hover:bg-white/8 focus-visible:ring-2 focus-visible:ring-brand-soft"
      >
        Volver al panel
        <ArrowRightIcon width="14" height="14" />
      </Link>
    </Card>
  );
}
