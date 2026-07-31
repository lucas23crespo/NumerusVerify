import type { Metadata } from 'next';
import Link from 'next/link';
import { AreaLineChart } from '@/components/charts/area-line-chart';
import { Donut } from '@/components/charts/donut';
import { PageHeader } from '@/components/shell/page-header';
import { ActivityList } from '@/components/ui/activity-list';
import { Badge, Delta } from '@/components/ui/badge';
import { Panel, PanelTag } from '@/components/ui/card';
import { KpiCard } from '@/components/ui/kpi-card';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  AUDIT_STATE_LABEL,
  CONCILIATION_SERIES,
  DISCREPANCY_SPLIT,
  HOME_KPIS,
  PERIOD,
  RECENT_ACTIVITY,
  RECENT_AUDITS,
} from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Home — NumerusNexo' };

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Home"
        subtitle={`RESUMEN GENERAL · ${PERIOD}`}
        monoSubtitle
        action={<Segmented label="Periodo" options={['Semana', 'Mes', 'Año']} defaultValue="Mes" />}
      />

      <div className="mb-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {HOME_KPIS.map((kpi) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            {...(kpi.unit ? { unit: kpi.unit } : {})}
            {...(kpi.foot ? { foot: kpi.foot } : {})}
            {...(kpi.valueClassName ? { valueClassName: kpi.valueClassName } : {})}
            accent={kpi.accent}
            trend={kpi.trend}
            trendColor={kpi.trendColor}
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

      <div className="mb-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Conciliación por subvención"
          subtitle="Monto acumulado mensual, en miles de UF"
          tag={<PanelTag>6 MESES</PanelTag>}
        >
          <AreaLineChart
            labels={CONCILIATION_SERIES.months}
            lines={CONCILIATION_SERIES.lines}
            caption="Monto conciliado mensual por tipo de subvención, de febrero a julio de 2026, en miles de UF."
          />
        </Panel>

        <Panel title="Estado de discrepancias" subtitle="847 auditorías totales">
          <div className="mt-3 flex flex-col items-center gap-5">
            <Donut segments={DISCREPANCY_SPLIT} total="847" />
            <ul className="w-full">
              {DISCREPANCY_SPLIT.map((segment) => (
                <li
                  key={segment.label}
                  className="flex items-center justify-between border-b border-white/6 py-2.5 last:border-b-0"
                >
                  <span className="flex items-center gap-2.5 text-[13px] font-semibold text-white/85">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ background: segment.color }}
                    />
                    {segment.label}
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-text-muted">
                    {segment.percent}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Últimas auditorías"
          action={
            <Link
              href="/auditorias"
              className="shrink-0 rounded-micro border border-brand-soft/25 bg-brand-soft/10 px-3 py-[5px] font-mono text-[10.5px] text-brand-bright transition-colors outline-none hover:bg-brand-soft/20 focus-visible:ring-2 focus-visible:ring-brand-soft"
            >
              VER TODAS →
            </Link>
          }
        >
          <Table caption="Últimas auditorías por establecimiento, con su monto y estado de conciliación.">
            <thead>
              <tr>
                <Th>RBD</Th>
                <Th>Colegio</Th>
                <Th numeric>Monto (UF)</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {RECENT_AUDITS.map((audit) => (
                <Tr key={audit.rbd}>
                  <Td numeric className="text-left">
                    {audit.rbd}
                  </Td>
                  <Td>{audit.colegio}</Td>
                  <Td numeric>{audit.monto}</Td>
                  <Td>
                    <Badge tone={audit.estado}>{AUDIT_STATE_LABEL[audit.estado]}</Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <Panel title="Actividad reciente">
          <ActivityList entries={RECENT_ACTIVITY} />
        </Panel>
      </div>
    </>
  );
}
