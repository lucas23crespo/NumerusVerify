import type { Metadata } from 'next';
import Link from 'next/link';
import { NormBadge } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { CARTERA_KPIS, CARTERA_METRICS, CLIENT_ROWS } from '@/lib/consola-clientes';

export const metadata: Metadata = { title: 'Cartera Verify — Consola Numerus Verify' };

const USE_TONE: Record<string, string> = {
  Alto: 'text-state-ok-ink',
  Medio: 'text-text',
  Bajo: 'text-state-warning-ink',
  'Sin actividad': 'text-text-faint',
};

/**
 * Cartera Verify — every sostenedor on the platform, in one table.
 *
 * The row is a link to the ficha, not a `div` with an `onClick` as the mockup
 * has it. The whole cell is not the link, though: only the name is. A table row
 * that is entirely one anchor makes the numbers inside it unselectable, and
 * copying an MRR out of this table is a thing people actually do.
 */
export default function CarteraPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', 'Cartera Verify']}
        title="Cartera Verify"
        subtitle="Gestión centralizada de sostenedores, establecimientos, licencias y actividad de la plataforma."
        action={<Button variant="primary">+ Nuevo cliente</Button>}
      />

      <KpiStrip entries={CARTERA_KPIS} />

      {/* The commercial line. Kept visually distinct from the KPI strip above:
          those count things on the platform, these are money, and running them
          together invites reading an MRR as an operational total. */}
      <Card className="mb-4 grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-6">
        {CARTERA_METRICS.map((metric) => (
          <div
            key={metric.label}
            className="px-4 py-3.5 lg:border-r lg:border-border lg:last:border-r-0"
          >
            <p className="text-[10.5px] text-text-muted">{metric.label}</p>
            <p className="mt-1 font-display text-[19px] font-semibold tabular-nums text-text-strong">
              {metric.value}
            </p>
          </div>
        ))}
      </Card>

      <Panel className="border-t-2 border-t-[var(--color-series-1)]">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <TextInput
            type="search"
            aria-label="Buscar sostenedor o RUT"
            placeholder="Buscar sostenedor o RUT…"
            className="max-w-[300px]"
          />
        </div>

        <Table caption="Sostenedores de la cartera, con su plan, estado de pago, uso y MRR.">
          <thead>
            <tr>
              <Th>Sostenedor</Th>
              <Th>Tipo</Th>
              <Th numeric>Colegios</Th>
              <Th>Plan / Tarifa</Th>
              <Th>Estado</Th>
              <Th>Estado pago</Th>
              <Th>Renovación</Th>
              <Th>Uso</Th>
              <Th numeric>MRR</Th>
              <Th>Ejecutivo</Th>
            </tr>
          </thead>
          <tbody>
            {CLIENT_ROWS.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-control bg-brand-wash font-display text-[11px] font-bold text-brand-ink"
                    >
                      {row.initials}
                    </span>
                    <span className="min-w-0">
                      <Link
                        href={`/consola/clientes/${row.id}`}
                        className="block font-semibold text-text-strong hover:underline"
                      >
                        {row.name}
                      </Link>
                      <span className="block font-mono text-[10px] text-text-muted">{row.rut}</span>
                    </span>
                  </span>
                </Td>
                <Td className="whitespace-nowrap">{row.tipo}</Td>
                <Td numeric>
                  <span className="block text-text-strong">{row.colegios}</span>
                  <span className="block font-mono text-[10px] text-text-muted">
                    {row.colegiosActivos}
                  </span>
                </Td>
                <Td>
                  <span className="block whitespace-nowrap text-text-strong">{row.plan}</span>
                  <span className="block font-mono text-[10px] whitespace-nowrap text-text-muted">
                    {row.tarifa}
                  </span>
                </Td>
                <Td>
                  <NormBadge state={row.estado} />
                </Td>
                <Td
                  className={
                    row.pagoTone === 'ok'
                      ? 'whitespace-nowrap text-state-ok-ink'
                      : 'font-semibold whitespace-nowrap text-state-error-ink'
                  }
                >
                  {row.pago}
                </Td>
                <Td>
                  <span className="block whitespace-nowrap text-text-strong">{row.renovacion}</span>
                  {row.renovacionDias && (
                    <span className="block font-mono text-[10px] text-text-muted">
                      {row.renovacionDias}
                    </span>
                  )}
                </Td>
                <Td className={`whitespace-nowrap ${USE_TONE[row.uso]}`}>{row.uso}</Td>
                <Td numeric className="font-semibold text-text-strong">
                  {row.mrr}
                </Td>
                <Td className="whitespace-nowrap">{row.ejecutivo}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>

        <p className="mt-4 border-t border-border pt-3 font-mono text-[11px] text-text-faint uppercase">
          Mostrando {CLIENT_ROWS.length} de 94 sostenedores
        </p>
      </Panel>
    </>
  );
}
