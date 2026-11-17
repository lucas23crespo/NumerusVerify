'use client';

import Link from 'next/link';
import { AportesCard } from '@/components/home/portal-home';
import { useTenantScope } from '@/components/shell/tenant-context';
import { Panel } from '@/components/ui/card';
import { ArrowRightIcon, CheckIcon, MinusIcon, WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  type ComponentKey,
  changePermille,
  componentAmount,
  componentDifference,
  componentDiscrepancies,
  formatPermille,
  formatUf,
  monthlySeries,
  netDifference,
  sumComponents,
  totalOf,
} from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { SERIES } from '@/lib/demo-data';
import { SUBVENCION_TABS } from '@/lib/subvenciones';
import { scopedColegios } from '@/lib/tenant';
import { KpiStrip } from './pieces';

const ROWS: readonly { key: ComponentKey; label: string; href: string }[] = [
  { key: 'Base', label: 'Subvención Base', href: '/financiamiento/base' },
  { key: 'SEP', label: 'SEP', href: '/financiamiento/sep' },
  { key: 'PIE', label: 'PIE', href: '/financiamiento/pie' },
  { key: 'Carrera Docente', label: 'Carrera Docente', href: '/financiamiento/carrera-docente' },
  { key: 'Gratuidad', label: 'Aporte por Gratuidad', href: '/financiamiento/gratuidad' },
  { key: 'FICOM', label: 'FICOM neto', href: '/financiamiento/ficom' },
];

/**
 * The consolidado for the chosen scope: the same six components as the
 * Resumen's chart, each against what MINEDUC paid. The total row is the
 * Resumen's July figure, by construction.
 */
export function MiFinanciamientoScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const j = sumComponents(colegios.map((col) => col.julio));
  const total = totalOf(j);
  const months = monthlySeries(colegios);
  const change = changePermille(totalOf(months[months.length - 2] ?? j), total);
  const net = netDifference(colegios);
  const hasRegimen = {
    Gratuidad: colegios.some((col) => col.regimen === 'gratuidad'),
    FICOM: colegios.some((col) => col.regimen === 'ficom'),
  };
  const applies = (key: ComponentKey) =>
    key === 'Gratuidad' ? hasRegimen.Gratuidad : key === 'FICOM' ? hasRegimen.FICOM : true;
  const review = ROWS.filter((row) => componentDiscrepancies(colegios, row.key).length > 0);
  const gratuidadCount = colegios.filter((col) => col.regimen === 'gratuidad').length;

  return (
    <>
      <nav aria-label="Componentes de financiamiento" className="mb-5 flex flex-wrap gap-2">
        <span
          aria-current="page"
          className="rounded-[20px] border border-brand bg-brand px-3.5 py-1.5 text-[14px] font-medium whitespace-nowrap text-white"
        >
          Todas
        </span>
        {SUBVENCION_TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="rounded-[20px] border border-border bg-surface px-3.5 py-1.5 text-[14px] font-medium whitespace-nowrap text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong"
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <KpiStrip
        entries={[
          {
            value: `${formatUf(total)} UF`,
            label: 'Total financiamiento',
            note: `${change >= 0 ? '+' : '−'}${formatPermille(Math.abs(change))}% vs junio`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: String(ROWS.filter((row) => applies(row.key)).length),
            label: 'Componentes activos',
            note: `De ${ROWS.length} del financiamiento mensual`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${formatUf(net, { sign: true })} UF`,
            label: 'Diferencia vs MINEDUC',
            note: review.length ? `${review.length} por revisar` : 'Dentro de tolerancia',
            tone: review.length ? 'error' : 'ok',
            accent: review.length ? SERIES.error : SERIES.ok,
          },
          {
            value: `${gratuidadCount} / ${colegios.length - gratuidadCount}`,
            label: 'Gratuidad / FICOM',
            note: 'Colegios por régimen',
            tone: 'neutral',
            accent: SERIES.ficom,
          },
        ]}
      />

      <Panel
        title="Detalle de julio"
        subtitle="Cada componente, contrastado contra lo que MINEDUC pagó este período."
        className="mb-[18px]"
      >
        <Table caption="Componentes del financiamiento con monto calculado por Verify, monto pagado por MINEDUC y su diferencia.">
          <thead>
            <tr>
              <Th>Componente</Th>
              <Th numeric>Verify · UF</Th>
              <Th numeric>Participación</Th>
              <Th numeric>MINEDUC · UF</Th>
              <Th numeric>Diferencia</Th>
              <Th>Estado</Th>
              <Th>Detalle</Th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const on = applies(row.key);
              const amount = componentAmount(j, row.key);
              const diff = componentDifference(colegios, row.key);
              const state = !on
                ? 'off'
                : componentDiscrepancies(colegios, row.key).length
                  ? 'review'
                  : 'ok';
              return (
                <Tr key={row.key}>
                  <Td className="font-medium whitespace-nowrap text-text-strong">
                    {row.label}
                    {row.key === 'FICOM' && on && (
                      <span className="block text-[12.5px] font-normal text-text-muted">
                        +{formatUf(j.ficomAporte)} aporte − {formatUf(j.ficomDescuento)} descuento
                      </span>
                    )}
                  </Td>
                  <Td numeric className="font-semibold text-text-strong">
                    {on ? formatUf(amount) : '—'}
                  </Td>
                  <Td numeric>
                    {on ? `${formatPermille(Math.round((amount * 1000) / (total || 1)))}%` : '—'}
                  </Td>
                  <Td numeric>{on ? formatUf(amount - diff) : '—'}</Td>
                  <Td
                    numeric
                    className={cn(
                      state === 'review' ? 'font-semibold text-state-error-ink' : 'text-text-muted',
                    )}
                  >
                    {on ? formatUf(diff, { sign: true }) : '—'}
                  </Td>
                  <Td>
                    <StateBadge state={state} />
                  </Td>
                  <Td>
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-[14px] font-medium whitespace-nowrap text-brand-ink hover:underline"
                    >
                      Ver detalle
                      <ArrowRightIcon width="12" height="12" aria-hidden="true" />
                    </Link>
                  </Td>
                </Tr>
              );
            })}
            <tr>
              <td className="px-2.5 pt-3.5 text-[15px] font-medium text-text-strong">Total</td>
              <td className="px-2.5 pt-3.5 text-right font-data text-[15px] font-semibold text-text-strong">
                {formatUf(total)}
              </td>
              <td className="px-2.5 pt-3.5 text-right font-data text-text-muted">100,0%</td>
              <td className="px-2.5 pt-3.5 text-right font-data">{formatUf(total - net)}</td>
              <td className="px-2.5 pt-3.5 text-right font-data text-text-muted">
                {formatUf(net, { sign: true })}
              </td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </Table>

        {/* Regla inviolable #6: the system classifies and evidences, it never
            rules that the State paid wrong. */}
        <p className="mt-4 rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3 text-[14px] leading-relaxed text-text-muted">
          <span className="font-medium text-text-strong">Clasificación del sistema: </span>
          los componentes marcados <strong>Revisar</strong> tienen diferencias fuera de tolerancia.
          Verify no dictamina que el Estado haya pagado mal — expone la diferencia para que tú
          decidas si reclamar. Los aportes no permanentes no suman a este total.
        </p>
      </Panel>

      <AportesCard colegios={colegios} />
    </>
  );
}

/** Estado is never colour alone: icon, text and colour (§6.5). */
function StateBadge({ state }: { state: 'ok' | 'review' | 'off' }) {
  const { label, style, Icon } = {
    ok: { label: 'Conforme', style: 'bg-state-ok-wash text-state-ok-ink', Icon: CheckIcon },
    review: {
      label: 'Revisar',
      style: 'bg-state-error-wash text-state-error-ink',
      Icon: WarningIcon,
    },
    off: { label: 'No aplica', style: 'bg-surface-hover text-text-faint', Icon: MinusIcon },
  }[state];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[15px] py-1 pr-[9px] pl-[7px] text-[13px] font-medium whitespace-nowrap',
        style,
      )}
    >
      <Icon width="12" height="12" aria-hidden="true" />
      {label}
    </span>
  );
}
