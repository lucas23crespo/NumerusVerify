import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NormBadge, PanelLink, StatusRow } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { DrawerRow, KpiStrip } from '@/components/subvencion/pieces';
import { Card, Panel } from '@/components/ui/card';
import { CheckIcon, WarningIcon } from '@/components/ui/icons';
import {
  auditState,
  auditSummary,
  calculadoJulio,
  coincidencePermille,
  colegiosOf,
  formatPermille,
  formatUf,
  largestDiscrepancy,
  pendingCursos,
  severityOf,
  sumComponents,
  totalOf,
} from '@/lib/cartera';
import { CLIENT_ROWS } from '@/lib/consola-clientes';
import { FICHA_CLIENT_ID, FICHA_ECOSYSTEM, FICHA_FINANCE, FICHA_HEALTH } from '@/lib/consola-ficha';
import { SERIES } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Ficha de sostenedor — Consola Numerus Verify' };

/** Prerenders one route per client in the cartera, so no ficha 404s. */
export function generateStaticParams() {
  return CLIENT_ROWS.map((client) => ({ id: client.id }));
}

const STATE_LABEL = {
  aprobada: 'CONCILIADO',
  pendiente_aprobacion: 'PENDIENTE',
  en_revision: 'EN REVISIÓN',
  discrepancia: 'DISCREPANCIA',
  sin_auditar: 'SIN AUDITAR',
} as const;

/**
 * The ficha of one sostenedor, for every row of the cartera.
 *
 * Its colegios, attendance and Verify-vs-MINEDUC figures come from the demo
 * cartera — the same rows as Control general and Cartera Verify. The health
 * score, the Numerus ecosystem and the YTD billing were drawn by the mockup for
 * Los Andes only; inventing them for the other five would put numbers on screen
 * that nothing backs, so they appear on that ficha alone.
 */
export default async function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = CLIENT_ROWS.find((row) => row.id === id);
  if (!client) notFound();

  const colegios = colegiosOf(id);
  const s = auditSummary(colegios);
  const total = totalOf(sumComponents(colegios.map((col) => col.julio)));
  const largest = largestDiscrepancy(colegios);
  const pending = pendingCursos(colegios);
  const designed = id === FICHA_CLIENT_ID;

  const attention = [
    ...colegios
      .filter((col) => auditState(col) === 'discrepancia')
      .map((col) => ({
        title: `Discrepancia ${severityOf(col) === 'critica' ? 'crítica' : 'moderada'} · ${col.nombre}`,
        note: `${col.diferenciaEn} · ${formatUf(col.diferencia, { sign: true })} UF · ${col.diasAbierta} días`,
      })),
    ...[...new Set(pending.map((p) => p.col.nombre))].map((nombre) => ({
      title: `Asistencia incompleta · ${nombre}`,
      note: 'Cursos sin lectura de julio',
    })),
    ...(client.pagoTone === 'error' ? [{ title: 'Pago en mora', note: client.pago }] : []),
  ];

  return (
    <>
      <PageHeader
        breadcrumb={['Clientes', client.name]}
        title={client.name}
        subtitle={`${colegios.length} establecimientos · Plan ${client.plan}`}
        action={<NormBadge state={client.estado} />}
      />

      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-text-muted">
        <span>{client.rut}</span>
        <span>{client.tipo}</span>
        {client.renovacion !== '—' && (
          <span>
            Renovación: {client.renovacion}
            {client.renovacionDias && ` (${client.renovacionDias})`}
          </span>
        )}
        <span>Ejecutivo: {client.ejecutivo}</span>
      </div>

      <KpiStrip
        entries={[
          {
            value: String(colegios.length),
            label: 'Colegios vinculados',
            note: `${s.auditados} auditados`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${formatUf(total)} UF`,
            label: 'Monto calculado',
            note: 'Julio 2026',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${formatPermille(coincidencePermille(colegios))}%`,
            label: 'Coincidencia con el pago',
            note: 'Calculado vs. pagado',
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: String(s.discrepancias),
            label: 'Discrepancias abiertas',
            note: `${s.criticas} críticas · ${s.moderadas} moderadas`,
            tone: s.discrepancias ? 'error' : 'ok',
            accent: SERIES.error,
          },
          {
            value: client.mrr,
            label: 'MRR',
            note: client.pago,
            tone: client.pagoTone === 'ok' ? 'ok' : 'error',
            accent: SERIES.ok,
          },
        ]}
      />

      <div className="grid gap-[18px] xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-[18px] xl:col-span-2">
          <Panel
            title={`Establecimientos (${colegios.length})`}
            subtitle="Julio 2026 · Asistencia Real y estado de la auditoría"
          >
            {colegios.map((col) => (
              <div
                key={col.rbd}
                className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-brand-wash text-[12px] font-semibold text-brand-ink"
                >
                  {col.nombre
                    .split(' ')
                    .filter((w) => w.length > 2)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium text-text-strong">
                    {col.nombre}
                    <NormBadge state={STATE_LABEL[auditState(col)]} />
                  </p>
                  <p className="mt-0.5 text-[13px] text-text-muted">
                    RBD {col.rbd} · {col.comuna} · {col.regimen === 'ficom' ? 'FICOM' : 'Gratuidad'}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-data text-[14px] font-semibold text-text-strong">
                    {formatUf(calculadoJulio(col))} UF
                  </p>
                  <p className="text-[13px] text-text-muted">
                    Real {formatPermille(col.asistenciaReal)}% · SIGE{' '}
                    {formatPermille(col.asistenciaSige)}%
                  </p>
                </div>
              </div>
            ))}
          </Panel>

          <Panel title="Verify vs MINEDUC">
            <DrawerRow label="En evaluación" value={`${formatUf(s.montoEnEvaluacion)} UF`} />
            <DrawerRow label="Pendientes de aprobación" value={String(s.pendientes)} />
            <DrawerRow
              label="Mayor diferencia"
              value={
                largest
                  ? `${largest.nombre} · ${formatUf(largest.diferencia, { sign: true })} UF`
                  : 'Sin diferencias fuera de tolerancia'
              }
            />
            <p className="mt-3 text-[13px] text-text-muted">
              Clasificación del sistema, no un veredicto · decide un Auditor.
            </p>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-[18px]">
          <Panel
            title="Atención requerida"
            tag={
              <span className="rounded-[15px] bg-state-warning-wash px-2.5 py-1 text-[13px] font-medium text-state-warning-ink">
                {attention.length}
              </span>
            }
          >
            {attention.length === 0 ? (
              <p className="flex items-center gap-2 text-[14px] text-state-ok-ink">
                <CheckIcon width="13" height="13" aria-hidden="true" /> Nada pendiente
              </p>
            ) : (
              attention.map((item) => (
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
                    <p className="text-[14px] font-medium text-text-strong">{item.title}</p>
                    <p className="mt-0.5 text-[13px] text-text-muted">{item.note}</p>
                  </div>
                </div>
              ))
            )}
          </Panel>

          <Panel title="Suscripción Verify">
            <DrawerRow label="Plan" value={client.plan} />
            <DrawerRow label="Tarifa" value={client.tarifa} />
            <DrawerRow label="MRR" value={client.mrr} />
            <DrawerRow label="Estado de pago" value={client.pago} />
            <PanelLink href="/consola/suscripciones">Ver detalle</PanelLink>
          </Panel>

          {designed && (
            <>
              <Panel title="Salud del cliente">
                <div className="mb-4 flex items-center gap-4">
                  <p className="text-center">
                    <span className="block text-[30px] leading-none font-medium text-text-strong">
                      {FICHA_HEALTH.score}
                    </span>
                    <span className="text-[12px] text-text-muted">/100</span>
                  </p>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-state-ok-ink">
                      {FICHA_HEALTH.verdict}
                    </p>
                    <p className="mt-0.5 text-[13px] text-text-muted">{FICHA_HEALTH.note}</p>
                  </div>
                </div>
                {FICHA_HEALTH.bars.map((bar) => (
                  <StatusRow key={bar.label} label={bar.label} value={`${bar.value}%`} tone="ok" />
                ))}
              </Panel>

              <Panel
                title="Ecosistema Numerus"
                subtitle={`${FICHA_ECOSYSTEM.activeCount} de ${FICHA_ECOSYSTEM.totalCount} soluciones activas`}
              >
                <ul>
                  {FICHA_ECOSYSTEM.active.map((product) => (
                    <li
                      key={product}
                      className="flex items-center gap-2 py-1.5 text-[14px] text-text-strong"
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
              </Panel>

              <Panel title="Estado financiero (YTD)">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Facturado', value: FICHA_FINANCE.facturado },
                    { label: 'Pagado', value: FICHA_FINANCE.pagado },
                    { label: 'Pendiente', value: FICHA_FINANCE.pendiente },
                  ].map((cell) => (
                    <Card key={cell.label} className="bg-surface-sunk p-2.5 text-center">
                      <p className="text-[12px] text-text-muted">{cell.label}</p>
                      <p className="mt-1 text-[16px] font-medium text-text-strong">{cell.value}</p>
                    </Card>
                  ))}
                </div>
              </Panel>
            </>
          )}

          <Link
            href="/consola/clientes"
            className="text-[14px] font-medium text-brand-ink hover:underline"
          >
            ← Volver a Cartera Verify
          </Link>
        </div>
      </div>
    </>
  );
}
