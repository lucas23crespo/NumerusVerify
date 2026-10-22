import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { ArrowRightIcon, CheckIcon, ClockIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { cn } from '@/lib/cn';
import { PAY_MONTHS, PROMEDIO_CHAIN, PROMEDIO_KPIS } from '@/lib/promedios';

export const metadata: Metadata = { title: 'Promedios — Numerus Verify' };

/**
 * How raw asistencia becomes the average that the calculation actually uses.
 *
 * The screen exists because the average is where most disputes start: a
 * sostenedor sees a figure they did not enter, applied to a month it was not
 * measured in. Regla inviolable #5 says every step of that has to be openable,
 * which is what the chain across the top is for.
 */
export default function PromediosPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Asistencia', 'Promedios']}
        title="Promedios"
        subtitle="Cómo se transforma tu asistencia en el promedio que usa Verify para calcular tu financiamiento."
      />

      <Panel
        title="Cómo se calcula tu promedio"
        subtitle="Agosto usa el promedio real de mayo, junio y julio — ventana móvil de 3 meses"
        className="mb-4"
      >
        {/* An ordered list, not a row of divs: the steps have an order, and the
            order is the point. Screen readers get "1 of 5" for free. */}
        <ol className="flex flex-wrap items-stretch gap-2">
          {PROMEDIO_CHAIN.map((link, index) => (
            <li key={link.step} className="flex min-w-0 flex-1 items-center gap-2">
              <div className="min-w-0 flex-1 rounded-card border border-border bg-surface-sunk px-3 py-2.5">
                <p className="font-data text-[11.5px] tracking-[0.08em] text-text-faint uppercase">
                  {link.step} · {link.label}
                </p>
                <p className="mt-1 font-display text-[19px] font-semibold tracking-[-0.02em] text-text-strong">
                  {link.value}
                </p>
                <p className="mt-0.5 text-[12.5px] text-text-muted">{link.detail}</p>
              </div>
              {index < PROMEDIO_CHAIN.length - 1 && (
                <ArrowRightIcon
                  width="14"
                  height="14"
                  aria-hidden="true"
                  className="shrink-0 text-text-faint"
                />
              )}
            </li>
          ))}
        </ol>

        <p className="mt-4 rounded-card border border-border bg-surface-sunk px-3.5 py-3 text-[13px] leading-relaxed text-text-muted">
          Este monto se calcula con el promedio real de asistencia de los últimos 3 meses cerrados,
          según la metodología vigente para el año escolar 2026.{' '}
          <span className="font-semibold text-text-strong">No se digita manualmente.</span>
        </p>
      </Panel>

      <KpiStrip entries={PROMEDIO_KPIS} />

      <Panel title="Promedio por mes de pago" subtitle="Provisional (se reliquida) vs. definitivo">
        <Table caption="Promedio aplicado en cada mes de pago, con los meses base que lo componen y si ya es definitivo.">
          <thead>
            <tr>
              <Th>Mes de pago</Th>
              <Th>Meses base</Th>
              <Th numeric>Promedio aplicado</Th>
              <Th>Estado</Th>
              <Th>Detalle</Th>
            </tr>
          </thead>
          <tbody>
            {PAY_MONTHS.map((row) => (
              <Tr key={row.month}>
                <Td className="font-semibold whitespace-nowrap text-text-strong">{row.month}</Td>
                <Td className="text-[13px]">{row.baseMonths}</Td>
                <Td
                  numeric
                  className={cn(
                    'font-semibold',
                    row.state === 'pending' ? 'text-state-warning-ink' : 'text-text-strong',
                  )}
                >
                  {row.average}
                </Td>
                <Td>
                  <StateBadge state={row.state} label={row.stateLabel} />
                </Td>
                <Td>
                  <Link
                    href="/consola/normativo/trazabilidad"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-ink transition-colors hover:text-brand-lift"
                  >
                    Ver detalle
                    <ArrowRightIcon width="12" height="12" aria-hidden="true" />
                  </Link>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}

/** Estado is never colour alone: icon, text and colour, per §6.5. */
function StateBadge({ state, label }: { state: 'final' | 'pending'; label: string }) {
  const final = state === 'final';
  const Icon = final ? CheckIcon : ClockIcon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-micro px-2 py-0.5',
        'font-data text-[11.5px] font-semibold tracking-[0.03em]',
        final
          ? 'bg-state-ok-wash text-state-ok-ink'
          : 'bg-state-warning-wash text-state-warning-ink',
      )}
    >
      <Icon width="11" height="11" aria-hidden="true" />
      {label}
    </span>
  );
}
