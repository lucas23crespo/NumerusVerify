import type { Metadata } from 'next';
import { ProjectionChart } from '@/components/charts/projection-chart';
import { PageHeader } from '@/components/shell/page-header';
import { Delta } from '@/components/ui/badge';
import { Panel, PanelTag } from '@/components/ui/card';
import { KpiCard } from '@/components/ui/kpi-card';
import { Scenarios } from '@/components/ui/scenarios';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  PROJECTION_ASSUMPTIONS,
  PROJECTION_BY_GRANT,
  PROJECTION_CHART,
  PROJECTION_KPIS,
  PROJECTION_SCENARIOS,
} from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Proyecciones — NumerusNexos' };

export default function ProyeccionesPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Panel', 'Proyecciones']}
        title="Proyecciones"
        subtitle="Estimación de subvenciones a recibir basada en asistencia y factores vigentes"
        action={
          <Segmented
            label="Horizonte"
            options={['Trimestre', 'Semestre', 'Año']}
            defaultValue="Semestre"
          />
        }
      />

      <Scenarios scenarios={PROJECTION_SCENARIOS} />

      <div className="mb-4 grid gap-4 md:grid-cols-3">
        {PROJECTION_KPIS.map((kpi) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            {...(kpi.unit ? { unit: kpi.unit } : {})}
            {...(kpi.foot ? { foot: kpi.foot } : {})}
            {...(kpi.valueClassName ? { valueClassName: kpi.valueClassName } : {})}
            accent={kpi.accent}
            delta={
              kpi.delta ? (
                <Delta direction={kpi.delta.direction} tone={kpi.delta.tone}>
                  {kpi.delta.text}
                </Delta>
              ) : undefined
            }
          />
        ))}
      </div>

      <Panel
        title="Proyección de subvención total"
        subtitle="UF acumuladas · histórico y proyección a 6 meses"
        tag={<PanelTag>MODELO V2.3</PanelTag>}
        className="mb-4"
      >
        <ProjectionChart
          historicLabels={PROJECTION_CHART.historicLabels}
          projectedLabels={PROJECTION_CHART.projectedLabels}
          historic={PROJECTION_CHART.historic}
          base={PROJECTION_CHART.base}
          low={PROJECTION_CHART.low}
          bandHigh={PROJECTION_CHART.bandHigh}
          bandLow={PROJECTION_CHART.bandLow}
          caption="Subvención total en UF acumuladas: histórico medido de febrero a julio de 2026, y proyección a noviembre bajo el escenario base y el escenario de asistencia -5%."
        />
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Proyección por subvención">
          <Table caption="Monto actual y proyectado a diciembre por tipo de subvención, con su tendencia.">
            <thead>
              <tr>
                <Th>Tipo</Th>
                <Th numeric>Actual (UF)</Th>
                <Th numeric>Proyectado Dic</Th>
                <Th numeric>Tendencia</Th>
              </tr>
            </thead>
            <tbody>
              {PROJECTION_BY_GRANT.map((row) => (
                <Tr key={row.tipo}>
                  <Td>{row.tipo}</Td>
                  <Td numeric>{row.actual}</Td>
                  <Td numeric>{row.proyectado}</Td>
                  <Td numeric className={row.up ? 'text-state-ok-text' : 'text-state-error-text'}>
                    <span aria-hidden="true">{row.up ? '↑' : '↓'}</span>
                    <span className="sr-only">{row.up ? 'sube' : 'baja'}</span> {row.trend}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <Panel title="Supuestos del modelo">
          <dl className="mt-1">
            {PROJECTION_ASSUMPTIONS.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 border-b border-white/6 py-3 last:border-b-0"
              >
                <dt className="text-[12.5px] text-text-muted">{row.label}</dt>
                <dd
                  className={`font-mono text-[13px] font-semibold tabular-nums ${
                    'tone' in row && row.tone === 'pending'
                      ? 'text-state-pending'
                      : 'text-text-strong'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </>
  );
}
