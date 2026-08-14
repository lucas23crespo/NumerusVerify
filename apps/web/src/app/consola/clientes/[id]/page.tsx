import type { Metadata } from 'next';
import { NormBadge, PanelLink, StatusRow } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { DrawerRow, KpiStrip } from '@/components/subvencion/pieces';
import { Card, Panel } from '@/components/ui/card';
import { NotDesignedYet } from '@/components/ui/empty-state';
import { CheckIcon, WarningIcon } from '@/components/ui/icons';
import { CLIENT_ROWS } from '@/lib/consola-clientes';
import {
  FICHA,
  FICHA_ATTENTION,
  FICHA_CLIENT_ID,
  FICHA_ECOSYSTEM,
  FICHA_FINANCE,
  FICHA_HEALTH,
  FICHA_KPIS,
  FICHA_SCHOOLS,
  FICHA_STATUS,
  FICHA_SUBSCRIPTION,
} from '@/lib/consola-ficha';

export const metadata: Metadata = { title: 'Ficha de sostenedor — Consola Numerus Verify' };

/** Prerenders one route per client in the cartera, so no ficha 404s. */
export function generateStaticParams() {
  return CLIENT_ROWS.map((client) => ({ id: client.id }));
}

const DELTA_TONE = {
  ok: 'text-state-ok-ink',
  error: 'text-state-error-ink',
  warning: 'text-state-warning-ink',
  neutral: 'text-text-muted',
} as const;

export default async function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = CLIENT_ROWS.find((row) => row.id === id);

  // The mockup draws exactly one ficha. Inventing a health score and a payment
  // history for the other five would be putting numbers on screen that nothing
  // backs, so the rest say so instead.
  if (id !== FICHA_CLIENT_ID) {
    return (
      <>
        {/* Spread rather than `subtitle={cond ? x : undefined}`: with
            `exactOptionalPropertyTypes` an explicit `undefined` is not the same
            as an absent prop, and `PageHeader` declares `subtitle?: string`. */}
        <PageHeader
          breadcrumb={['Clientes', client?.name ?? 'Sostenedor']}
          title={client?.name ?? 'Sostenedor'}
          {...(client
            ? { subtitle: `${client.colegios} establecimientos · Plan ${client.plan}` }
            : {})}
        />
        <NotDesignedYet
          title={client?.name ?? 'Ficha de sostenedor'}
          what="La ficha detallada de este sostenedor no está dibujada en los mockups. Sólo Fundación Educacional Los Andes tiene una ficha diseñada."
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', FICHA.name]}
        title={FICHA.name}
        subtitle={FICHA.subtitle}
        action={<NormBadge state={FICHA.state} />}
      />

      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] text-text-muted">
        {FICHA.meta.map((entry) => (
          <span key={entry}>{entry}</span>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FICHA.chips.map((chip) => (
          <span
            key={chip.label}
            className={`rounded-capsule border px-3 py-1 text-[11px] font-semibold ${
              chip.on
                ? 'border-state-ok/40 bg-state-ok-wash text-state-ok-ink'
                : 'border-border text-text-muted'
            }`}
          >
            {chip.label}
          </span>
        ))}
      </div>

      <nav aria-label="Sección" className="mb-5 flex flex-wrap gap-1 border-b border-border">
        {FICHA.tabs.map((tab, index) => (
          <span
            key={tab}
            aria-current={index === 0 ? 'page' : undefined}
            title={index === 0 ? undefined : 'Vista no diseñada todavía'}
            className={
              index === 0
                ? '-mb-px border-b-2 border-b-brand px-3.5 py-2.5 text-[13px] font-semibold text-text-strong'
                : '-mb-px cursor-not-allowed border-b-2 border-b-transparent px-3.5 py-2.5 text-[13px] font-semibold text-text-faint'
            }
          >
            {tab}
          </span>
        ))}
      </nav>

      <KpiStrip entries={FICHA_KPIS} />

      <div className="grid gap-4 xl:grid-cols-3">
        {/* ---- column 1: what state the account is in ---- */}
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Estado del cliente" className="border-t-2 border-t-[var(--color-series-1)]">
            {FICHA_STATUS.map((row) => (
              <StatusRow key={row.label} label={row.label} value={row.value} tone={row.tone} />
            ))}
          </Panel>

          <Panel
            title={`Establecimientos (${FICHA_SCHOOLS.length})`}
            className="border-t-2 border-t-[var(--color-series-2)]"
          >
            {FICHA_SCHOOLS.map((school) => (
              <div
                key={school.name}
                className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-control bg-brand-wash font-display text-[11px] font-bold text-brand-ink"
                >
                  {school.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-text-strong">
                    {school.name}
                    <NormBadge state={school.state} />
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-text-muted">{school.rbd}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-[12px] font-semibold text-text-strong">
                    {school.metric}
                  </p>
                  <p className={`font-mono text-[10px] ${DELTA_TONE[school.deltaTone]}`}>
                    {school.delta}
                  </p>
                </div>
              </div>
            ))}
          </Panel>
        </div>

        {/* ---- column 2: how healthy, on what plan, with what else ---- */}
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Salud del cliente" className="border-t-2 border-t-[var(--color-series-6)]">
            <div className="mb-4 flex items-center gap-4">
              <div className="text-center">
                <p className="font-display text-[30px] leading-none font-semibold text-text-strong">
                  {FICHA_HEALTH.score}
                </p>
                <p className="font-mono text-[10px] text-text-muted">/100</p>
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-state-ok-ink">
                  {FICHA_HEALTH.verdict}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">{FICHA_HEALTH.note}</p>
              </div>
            </div>

            {FICHA_HEALTH.bars.map((bar) => (
              <div key={bar.label} className="mb-2.5">
                <div className="mb-1 flex items-center justify-between text-[11.5px]">
                  <span className="text-text-muted">{bar.label}</span>
                  <span className="font-mono font-semibold text-text-strong">{bar.value}%</span>
                </div>
                <progress
                  value={bar.value}
                  max={100}
                  aria-label={`${bar.label}: ${bar.value}%`}
                  className="h-1.5 w-full overflow-hidden rounded-capsule [&::-webkit-progress-bar]:bg-surface-hover [&::-webkit-progress-value]:rounded-capsule [&::-webkit-progress-value]:bg-[var(--color-brand-lift)]"
                />
              </div>
            ))}
          </Panel>

          <Panel title="Suscripción Verify" className="border-t-2 border-t-[var(--color-series-5)]">
            {FICHA_SUBSCRIPTION.map((row) => (
              <DrawerRow key={row.label} label={row.label} value={row.value} />
            ))}
            <PanelLink href="/consola/suscripciones">Ver detalle</PanelLink>
          </Panel>

          <Panel
            title="Ecosistema Numerus"
            subtitle={`${FICHA_ECOSYSTEM.activeCount} de ${FICHA_ECOSYSTEM.totalCount} soluciones activas`}
            className="border-t-2 border-t-[var(--color-series-3)]"
          >
            <p className="mb-2 font-mono text-[9.5px] tracking-[0.06em] text-text-faint uppercase">
              Activas
            </p>
            <ul className="mb-4">
              {FICHA_ECOSYSTEM.active.map((product) => (
                <li
                  key={product}
                  className="flex items-center gap-2 py-1.5 text-[12px] text-text-strong"
                >
                  <CheckIcon
                    width="13"
                    height="13"
                    aria-hidden="true"
                    className="shrink-0 text-state-ok-ink"
                  />
                  {product}
                </li>
              ))}
            </ul>
            <p className="mb-2 font-mono text-[9.5px] tracking-[0.06em] text-text-faint uppercase">
              Oportunidades
            </p>
            <ul>
              {FICHA_ECOSYSTEM.opportunities.map((product) => (
                <li
                  key={product}
                  className="flex items-center gap-2 py-1.5 text-[12px] text-text-muted"
                >
                  <span
                    aria-hidden="true"
                    className="size-[13px] shrink-0 rounded-full border border-border"
                  />
                  {product}
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        {/* ---- column 3: what needs doing, and the money ---- */}
        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            title="Atención requerida"
            tag={
              <span className="rounded-capsule bg-state-warning-wash px-2.5 py-1 font-mono text-[10px] font-semibold text-state-warning-ink">
                {FICHA_ATTENTION.length}
              </span>
            }
            className="border-t-2 border-t-[var(--color-series-4)]"
          >
            {FICHA_ATTENTION.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-2.5 border-b border-border py-2.5 last:border-b-0"
              >
                <WarningIcon
                  width="14"
                  height="14"
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-state-warning-ink"
                />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-text-strong">{item.title}</p>
                  <p className="mt-0.5 text-[10.5px] text-text-muted">{item.note}</p>
                </div>
              </div>
            ))}
          </Panel>

          <Panel
            title="Estado financiero (YTD)"
            className="border-t-2 border-t-[var(--color-series-6)]"
          >
            <div className="mb-4 grid grid-cols-3 gap-2">
              {[
                { label: 'Facturado', value: FICHA_FINANCE.facturado, tone: 'text-text-strong' },
                { label: 'Pagado', value: FICHA_FINANCE.pagado, tone: 'text-state-ok-ink' },
                { label: 'Pendiente', value: FICHA_FINANCE.pendiente, tone: 'text-state-ok-ink' },
              ].map((cell) => (
                <Card key={cell.label} className="bg-surface-sunk p-2.5 text-center">
                  <p className="font-mono text-[9px] text-text-faint uppercase">{cell.label}</p>
                  <p className={`mt-1 font-display text-[15px] font-semibold ${cell.tone}`}>
                    {cell.value}
                  </p>
                </Card>
              ))}
            </div>

            <p className="mb-1.5 font-mono text-[9.5px] tracking-[0.06em] text-text-faint uppercase">
              Próxima facturación
            </p>
            <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-sunk p-3 text-[12px]">
              <span className="text-text-strong">{FICHA_FINANCE.nextDate}</span>
              <span className="font-mono text-text-muted">{FICHA_FINANCE.nextAmount}</span>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
