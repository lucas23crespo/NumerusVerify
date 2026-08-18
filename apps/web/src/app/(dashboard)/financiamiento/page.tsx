import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { ArrowRightIcon, CheckIcon, MinusIcon, WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { cn } from '@/lib/cn';
import { FINANCIAMIENTO_COMPONENTS, MI_FINANCIAMIENTO_KPIS } from '@/lib/mi-financiamiento';
import { SUBVENCION_TABS } from '@/lib/subvenciones';

export const metadata: Metadata = { title: 'Mi Financiamiento — Numerus Verify' };

/**
 * The consolidado: every component of the sostenedor's financing in one table,
 * with the quick selector into the ten per-subvención screens.
 *
 * This is the landing screen of the Financiamiento group, so the ten detail
 * routes hang beneath it (`/financiamiento/sep`, …) rather than beside it —
 * which is also what keeps "Mi Financiamiento" lit in the rail while the user
 * is inside any one of them.
 */
export default function MiFinanciamientoPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Financiamiento', 'Mi Financiamiento']}
        title="Mi Financiamiento"
        subtitle="Detalle de cada componente de tu financiamiento — cuánto corresponde y cómo evoluciona."
      />

      {/* The quick selector. Every pill is a real route: the previous version
          rendered half of them as inert text because the screens did not exist
          yet, and all ten now do. */}
      <nav aria-label="Componentes de financiamiento" className="mb-5 flex flex-wrap gap-2">
        <span className="rounded-capsule border border-brand bg-brand px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-text-on-brand">
          Todas
        </span>
        {SUBVENCION_TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="rounded-capsule border border-border bg-surface px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong"
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <KpiStrip entries={MI_FINANCIAMIENTO_KPIS} />

      <Panel
        title="Detalle"
        subtitle="Cada componente, contrastado contra lo que MINEDUC pagó este período."
      >
        <Table caption="Componentes del financiamiento del sostenedor, con monto calculado por Verify, monto pagado por MINEDUC y su diferencia.">
          <thead>
            <tr>
              <Th>Componente</Th>
              <Th numeric>Monto</Th>
              <Th numeric>Participación</Th>
              <Th numeric>Verify</Th>
              <Th numeric>MINEDUC</Th>
              <Th numeric>Diferencia</Th>
              <Th>Estado</Th>
              <Th>Detalle</Th>
            </tr>
          </thead>
          <tbody>
            {FINANCIAMIENTO_COMPONENTS.map((row) => (
              <Tr key={row.label}>
                <Td className="font-semibold whitespace-nowrap text-text-strong">{row.label}</Td>
                <Td numeric className="font-semibold text-text-strong">
                  {row.amount}
                </Td>
                <Td numeric>{row.share}</Td>
                <Td numeric>{row.verify}</Td>
                <Td numeric>{row.mineduc}</Td>
                <Td
                  numeric
                  className={cn(
                    row.state === 'review' && 'font-semibold text-state-error-ink',
                    row.state === 'ok' && 'text-text-muted',
                  )}
                >
                  {row.diff}
                </Td>
                <Td>
                  <StateBadge state={row.state} label={row.stateLabel} />
                </Td>
                <Td>
                  {row.href ? (
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-ink transition-colors hover:text-brand-lift"
                    >
                      Ver detalle
                      <ArrowRightIcon width="12" height="12" aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="text-[11.5px] text-text-faint">{row.hint}</span>
                  )}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>

        {/* Regla inviolable #6: the system classifies and evidences, it never
            rules that the State paid wrong. "REVISAR" is an invitation to look,
            and the wording here has to keep saying so. */}
        <p className="mt-4 rounded-card border border-border bg-surface-sunk px-3.5 py-3 text-[12px] leading-relaxed text-text-muted">
          <span className="font-semibold text-text-strong">Clasificación, no veredicto: </span>
          los componentes marcados <strong>REVISAR</strong> quedaron fuera de tolerancia y están
          pendientes de aprobación. Verify no dictamina que el Estado haya pagado mal — expone la
          diferencia y la cadena de reglas que la produjo para que una persona decida si reclamar.
        </p>
      </Panel>
    </>
  );
}

/** Estado is never colour alone: icon, text and colour, per §6.5. */
function StateBadge({ state, label }: { state: 'ok' | 'review' | 'off'; label: string }) {
  const style = {
    ok: 'bg-state-ok-wash text-state-ok-ink',
    review: 'bg-state-error-wash text-state-error-ink',
    off: 'bg-surface-hover text-text-faint',
  }[state];

  const Icon = { ok: CheckIcon, review: WarningIcon, off: MinusIcon }[state];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-micro px-2 py-0.5',
        'font-mono text-[9.5px] font-semibold tracking-[0.03em]',
        style,
      )}
    >
      <Icon width="11" height="11" aria-hidden="true" />
      {label}
    </span>
  );
}
