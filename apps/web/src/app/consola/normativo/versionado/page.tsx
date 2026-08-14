import type { Metadata } from 'next';
import { NormBadge } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { NORMATIVE_VERSION } from '@/lib/consola-normativo';
import {
  CURRENT_VERSION_COMPONENTS,
  VERSION_ROWS,
  VERSIONADO_KPIS,
} from '@/lib/consola-versionado';

export const metadata: Metadata = { title: 'Versionado Normativo — Consola Numerus Verify' };

/**
 * The history of the normative model.
 *
 * The component counts per version are the point of this table: it is how you
 * see that v2026.2 adds two factores and two reglas de negocio over v2026.1
 * without opening either. They are rendered as four separate right-aligned
 * columns rather than the mockup's single `239 · 12 · 38 · 56` cell — that cell
 * is unreadable at a glance and impossible to scan down.
 */
export default function VersionadoPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Gobierno normativo', 'Versionado']}
        title="Versionado"
        subtitle="Evolución histórica del modelo normativo y sus componentes."
        action={<Button variant="primary">+ Nueva versión</Button>}
      />

      <KpiStrip entries={VERSIONADO_KPIS} />

      <nav aria-label="Vista" className="mb-4 flex flex-wrap gap-1 border-b border-border">
        <span
          aria-current="page"
          className="-mb-px border-b-2 border-b-brand px-4 py-2.5 text-[13px] font-semibold text-text-strong"
        >
          Historial de versiones
        </span>
        <span
          title="Vista no diseñada todavía"
          className="-mb-px cursor-not-allowed border-b-2 border-b-transparent px-4 py-2.5 text-[13px] font-semibold text-text-faint"
        >
          Comparador de versiones
        </span>
      </nav>

      <Panel
        title="Historial de versiones"
        subtitle="Cada versión fija el catálogo completo con el que se calculó un período."
        className="border-t-2 border-t-[var(--color-series-1)]"
      >
        <Table caption="Versiones del modelo normativo, sus componentes e impacto.">
          <thead>
            <tr>
              <Th>Versión</Th>
              <Th>Estado</Th>
              <Th>Vigencia</Th>
              <Th>Tipo</Th>
              <Th numeric>Factores</Th>
              <Th numeric>R. promedio</Th>
              <Th numeric>R. negocio</Th>
              <Th numeric>Parámetros</Th>
              <Th>Impacto estimado</Th>
              <Th>Publicado por</Th>
            </tr>
          </thead>
          <tbody>
            {VERSION_ROWS.map((row) => (
              <Tr key={row.code}>
                <Td className="font-mono font-semibold whitespace-nowrap text-text-strong">
                  {row.code}
                </Td>
                <Td>
                  <NormBadge state={row.state} />
                </Td>
                <Td className="whitespace-nowrap">{row.vigencia}</Td>
                <Td>{row.tipo}</Td>
                {row.componentes.map((count, index) => (
                  <Td
                    // The four counts are a fixed tuple; their column heading is
                    // their identity.
                    key={['Factores', 'R. promedio', 'R. negocio', 'Parámetros'][index]}
                    numeric
                  >
                    {count}
                  </Td>
                ))}
                <Td>
                  <span className="block text-[12px] text-text-strong">{row.impacto}</span>
                  <span className="block font-mono text-[10.5px] text-text-muted">
                    {row.colegios}
                  </span>
                </Td>
                <Td className="whitespace-nowrap">{row.publicadoPor}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel
          title="Detalle de la versión"
          tag={<NormBadge state={NORMATIVE_VERSION.state} />}
          className="border-t-2 border-t-[var(--color-series-5)]"
        >
          <p className="font-display text-[22px] font-semibold tracking-[-0.02em] text-text-strong">
            {NORMATIVE_VERSION.code}
          </p>
          <p className="mt-1 text-[12.5px] text-text-muted">{NORMATIVE_VERSION.name}</p>
          <div className="mt-3 flex items-center justify-between gap-4 border-t border-border pt-3 text-[12px]">
            <span className="text-text-muted">Vigencia</span>
            <span className="font-semibold text-text-strong">01/01/2026 al 31/12/2026</span>
          </div>
        </Panel>

        <Panel
          title={`Componentes de la versión vigente ${NORMATIVE_VERSION.code}`}
          className="border-t-2 border-t-[var(--color-series-2)]"
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CURRENT_VERSION_COMPONENTS.map((component) => (
              <Card key={component.label} className="bg-surface-sunk p-3 text-center">
                <p className="font-display text-[20px] font-semibold tabular-nums text-text-strong">
                  {component.value}
                </p>
                <p className="mt-1 text-[10.5px] leading-snug text-text-muted">{component.label}</p>
              </Card>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
