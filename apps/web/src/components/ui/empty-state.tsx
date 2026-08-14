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
      <p className="rounded-capsule bg-state-pending-wash px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-state-pending-ink">
        Pantalla sin diseñar
      </p>
      <h2 className="font-display text-2xl font-semibold text-text-strong">{title}</h2>
      <p className="max-w-xl text-sm leading-relaxed text-text-muted">{what}</p>
      {/* The count used to be spelled out here ("ninguno de los nueve HTML").
          Mockups arrive in batches, so a number in this string goes stale the
          moment one does — and a stale number on the one screen whose entire
          job is to be honest about what exists is the worst place to have it. */}
      <p className="max-w-xl text-sm leading-relaxed text-text-muted">
        Este destino existe en el menú de los mockups, pero ninguno de los HTML entregados hasta
        ahora la dibuja. La ruta está creada para que la navegación de la demo sea completa.
      </p>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-faint">
        {reference}
      </p>
      <Link
        href="/dashboard"
        className="mt-2 inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-2.5 text-[13px] font-medium text-text transition-colors hover:bg-surface-hover"
      >
        Volver al panel
        <ArrowRightIcon width="14" height="14" />
      </Link>
    </Card>
  );
}
