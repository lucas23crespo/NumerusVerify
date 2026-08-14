import type { Metadata } from 'next';
import Link from 'next/link';
import { NormBadge } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { SUBSCRIPTION_ROWS, SUSCRIPCIONES_KPIS } from '@/lib/consola-clientes';

export const metadata: Metadata = { title: 'Suscripciones — Consola Numerus Verify' };

/**
 * Suscripciones — the commercial view of the same cartera.
 *
 * Deliberately a separate screen from Cartera Verify rather than a tab on it:
 * the two answer different questions of the same roster. Cartera asks "how is
 * this client doing" (uso, deuda, ejecutivo); Suscripciones asks "what did we
 * sell them and when does it lapse" (plan, licencias, vigencia). The mockups
 * give them separate sidebar entries for that reason.
 */
export default function SuscripcionesPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', 'Suscripciones']}
        title="Suscripciones"
        subtitle="Gestión de planes, licencias, tarifas y vigencias de las suscripciones Verify."
        action={<Button variant="primary">+ Nueva suscripción</Button>}
      />

      <KpiStrip entries={SUSCRIPCIONES_KPIS} />

      <nav aria-label="Vista" className="mb-4 flex flex-wrap gap-1 border-b border-border">
        <span
          aria-current="page"
          className="-mb-px border-b-2 border-b-brand px-4 py-2.5 text-[13px] font-semibold text-text-strong"
        >
          Resumen
        </span>
        {['Licencias', 'Plan', 'Vigencia'].map((tab) => (
          <span
            key={tab}
            title="Vista no diseñada todavía"
            className="-mb-px cursor-not-allowed border-b-2 border-b-transparent px-4 py-2.5 text-[13px] font-semibold text-text-faint"
          >
            {tab}
          </span>
        ))}
      </nav>

      <Panel className="border-t-2 border-t-[var(--color-series-1)]">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <TextInput
            type="search"
            aria-label="Buscar sostenedor o RUT"
            placeholder="Buscar sostenedor o RUT…"
            className="max-w-[300px]"
          />
        </div>

        <Table caption="Suscripciones Verify con su plan, licencias asignadas, vigencia y MRR.">
          <thead>
            <tr>
              <Th>Sostenedor</Th>
              <Th>Plan</Th>
              <Th>Modelo tarifario</Th>
              <Th>Colegios</Th>
              <Th>Licencias</Th>
              <Th>Estado</Th>
              <Th>Vigencia</Th>
              <Th>Renovación</Th>
              <Th numeric>MRR</Th>
            </tr>
          </thead>
          <tbody>
            {SUBSCRIPTION_ROWS.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <Link
                    href={`/consola/clientes/${row.id}`}
                    className="block font-semibold text-text-strong hover:underline"
                  >
                    {row.name}
                  </Link>
                  <span className="block font-mono text-[10px] text-text-muted">{row.rut}</span>
                </Td>
                <Td className="whitespace-nowrap">{row.plan}</Td>
                <Td className="font-mono text-[11px] whitespace-nowrap">{row.tarifa}</Td>
                <Td className="whitespace-nowrap">{row.colegios}</Td>
                <Td>
                  <span className="block font-mono font-semibold text-text-strong">
                    {row.licencias}
                  </span>
                  <span
                    className={`block font-mono text-[10px] ${
                      row.licenciasEstado === 'Asignadas'
                        ? 'text-text-muted'
                        : 'text-state-warning-ink'
                    }`}
                  >
                    {row.licenciasEstado}
                  </span>
                </Td>
                <Td>
                  <NormBadge state={row.estado} />
                </Td>
                <Td className="text-[11px] whitespace-nowrap">{row.vigencia}</Td>
                <Td>
                  <span className="block whitespace-nowrap text-text-strong">{row.renovacion}</span>
                  {row.renovacionDias && (
                    <span className="block font-mono text-[10px] text-text-muted">
                      {row.renovacionDias}
                    </span>
                  )}
                </Td>
                <Td numeric className="font-semibold text-text-strong">
                  {row.mrr}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>

        <p className="mt-4 border-t border-border pt-3 font-mono text-[11px] text-text-faint uppercase">
          Mostrando {SUBSCRIPTION_ROWS.length} de 155 suscripciones
        </p>
      </Panel>
    </>
  );
}
