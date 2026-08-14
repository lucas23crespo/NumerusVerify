import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ActivityItem,
  FlowChain,
  NormBadge,
  PanelLink,
  StatusRow,
  VigencyItem,
} from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { DrawerRow, KpiStrip } from '@/components/subvencion/pieces';
import { Card, Panel } from '@/components/ui/card';
import {
  CALC_CHAIN,
  LAST_INTEGRAL_VALIDATION,
  MODEL_COVERAGE,
  MODEL_STATUS,
  NORMATIVE_VERSION,
  NORMATIVO_ACTIVITY,
  NORMATIVO_KPIS,
  QA_RISKS,
  QUICK_ACCESS,
  UPCOMING_CHANGES,
} from '@/lib/consola-normativo';

export const metadata: Metadata = {
  title: 'Centro de Control Normativo — Consola Numerus Verify',
};

/**
 * The hub of Gobierno Normativo.
 *
 * Every other screen in this section is a drill-down from something on this
 * page, so it is built as a dashboard of entry points rather than a screen with
 * its own subject: what version is live, is the model healthy, what lands next,
 * what is failing QA, and the chain a figure travels.
 */
export default function CentroControlNormativoPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Gobierno normativo', 'Centro de control']}
        title="Centro de Control Normativo"
        subtitle="Gobernanza del modelo normativo que impulsa los cálculos de Verify."
        action={
          <p className="font-mono text-[11px] text-text-muted">
            Fecha del sistema: {NORMATIVE_VERSION.systemDate}
          </p>
        }
      />

      <KpiStrip entries={NORMATIVO_KPIS} />

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        <Panel
          title="Versión normativa activa"
          tag={<NormBadge state={NORMATIVE_VERSION.state} />}
          className="border-t-2 border-t-[var(--color-series-1)]"
        >
          <p className="mb-2 font-display text-[22px] font-semibold tracking-[-0.02em] text-text-strong">
            {NORMATIVE_VERSION.code}
          </p>
          <DrawerRow label="Nombre" value={NORMATIVE_VERSION.name} />
          <DrawerRow label="Vigencia" value={NORMATIVE_VERSION.vigencia} />
          <PanelLink href="/consola/normativo/versionado">Ver detalle de versión</PanelLink>
        </Panel>

        <Panel
          title="Estado del modelo normativo"
          className="border-t-2 border-t-[var(--color-series-5)]"
        >
          {MODEL_STATUS.map((row) => (
            <StatusRow key={row.label} label={row.label} value={row.value} tone={row.tone} />
          ))}
          <PanelLink href="/consola/normativo/factores">Ver estado detallado</PanelLink>
        </Panel>

        <Panel
          title="Cambios próximos a entrar en vigencia"
          className="border-t-2 border-t-[var(--color-series-4)]"
        >
          {UPCOMING_CHANGES.map((change) => (
            <VigencyItem key={change.title} {...change} />
          ))}
          <PanelLink href="/consola/normativo/versionado">Ver calendario de vigencias</PanelLink>
        </Panel>

        <Panel title="QA y riesgos" className="border-t-2 border-t-[var(--color-state-error)]">
          {QA_RISKS.map((row) => (
            <StatusRow
              key={row.label}
              label={row.label}
              value={row.value}
              tone={row.tone}
              href="/consola/normativo/qa"
            />
          ))}
          <PanelLink href="/consola/normativo/qa">Ir a QA y Validación</PanelLink>
        </Panel>
      </div>

      <Panel
        title="Cobertura del modelo normativo"
        className="mt-4 border-t-2 border-t-[var(--color-series-1)]"
      >
        <dl className="mb-5 flex flex-wrap gap-x-8 gap-y-4">
          {MODEL_COVERAGE.map((entry) => (
            <div key={entry.label}>
              <dt className="font-mono text-[10px] tracking-[0.05em] text-text-faint uppercase">
                {entry.label}
              </dt>
              <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-text-strong">
                {entry.count}{' '}
                <span className="text-[11px] font-normal text-text-muted">factores</span>
              </dd>
            </div>
          ))}
        </dl>

        <FlowChain steps={CALC_CHAIN} />

        <p className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-[11.5px] text-text-muted">
          <span>Última validación integral: {LAST_INTEGRAL_VALIDATION.when}</span>
          <span className="font-mono font-semibold text-state-ok-ink">
            Resultado: {LAST_INTEGRAL_VALIDATION.result}
          </span>
        </p>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Accesos rápidos" className="border-t-2 border-t-[var(--color-series-2)]">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_ACCESS.map((entry) => (
              <Link key={entry.href} href={entry.href} className="block">
                <Card lift className="h-full bg-surface-sunk p-3.5">
                  <p className="text-[12px] font-semibold text-text-strong">{entry.label}</p>
                  <p className="mt-1 text-[10.5px] leading-snug text-text-muted">{entry.note}</p>
                </Card>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel
          title="Actividad reciente"
          className="border-t-2 border-t-[var(--color-series-3)]"
          action={<PanelLink href="/consola/normativo/trazabilidad">Ver todo</PanelLink>}
        >
          {NORMATIVO_ACTIVITY.map((entry) => (
            <ActivityItem key={entry.text} {...entry} />
          ))}
        </Panel>
      </div>

      <p className="mt-4 flex flex-wrap justify-between gap-3 rounded-card border border-border bg-surface-sunk px-5 py-3.5 text-[11.5px] text-text-muted">
        <span>
          El modelo normativo de Verify es la fuente única de verdad que determina los cálculos de
          financiamiento escolar.
        </span>
        <span>
          ¿Dudas del modelo normativo? Escríbenos a{' '}
          <a href="mailto:soporte@numerus.cl" className="text-brand-ink hover:underline">
            soporte@numerus.cl
          </a>
        </span>
      </p>
    </>
  );
}
