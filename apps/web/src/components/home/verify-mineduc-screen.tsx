'use client';

import { KpiStrip } from '@/components/subvencion/pieces';
import {
  auditState,
  auditSummary,
  calculadoJulio,
  coincidencePermille,
  colegiosOf,
  formatPermille,
  formatUf,
  netDifference,
  PERIOD_LABEL,
  pagadoJulio,
} from '@/lib/cartera';
import { SERIES } from '@/lib/demo-data';
import { scopedColegios } from '@/lib/tenant';
import { useTenantScope } from '../shell/tenant-context';
import { ShieldIcon } from '../ui/icons';
import { Pill } from './home-cards';
import { estadoPortal } from './portal-home';
import { ScopedTable } from './scoped-table';

/**
 * Verify vs MINEDUC for the sostenedor: what Verify calculated, what MINEDUC
 * paid, and the difference per colegio. The same rows and the same rule as the
 * Resumen's gauge and "Requieren tu atención" card, so the three always agree.
 */
export function VerifyMineducScreen() {
  const { scope } = useTenantScope();
  const all = colegiosOf(scope.sostenedorId);
  const colegios = scopedColegios(scope);
  const audited = colegios.filter((col) => auditState(col) !== 'sin_auditar');
  const summary = auditSummary(colegios);
  const calculado = audited.reduce((acc, col) => acc + calculadoJulio(col), 0);
  const pagado = audited.reduce((acc, col) => acc + pagadoJulio(col), 0);

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: `${formatPermille(coincidencePermille(colegios))}%`,
            label: 'Del pago coincide',
            note: `${audited.length} de ${colegios.length} con liquidación`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${formatUf(calculado)} UF`,
            label: 'Calculado por Verify',
            note: PERIOD_LABEL,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${formatUf(pagado)} UF`,
            label: 'Pagado por MINEDUC',
            note: 'Según liquidación',
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: `${formatUf(netDifference(colegios), { sign: true })} UF`,
            label: 'Diferencia',
            note: `${summary.discrepancias} fuera de tolerancia`,
            tone: summary.discrepancias ? 'error' : 'ok',
            accent: summary.discrepancias ? SERIES.error : SERIES.ok,
          },
        ]}
      />

      <ScopedTable
        title="Calculado vs. pagado por colegio"
        rows={all}
        empty="Este sostenedor no tiene colegios vinculados."
        columns={[
          { header: 'Calculado · UF', numeric: true, cell: (col) => formatUf(calculadoJulio(col)) },
          {
            header: 'Pagado · UF',
            numeric: true,
            cell: (col) => (auditState(col) === 'sin_auditar' ? '—' : formatUf(pagadoJulio(col))),
          },
          {
            header: 'Diferencia · UF',
            numeric: true,
            cell: (col) =>
              auditState(col) === 'sin_auditar' ? '—' : formatUf(col.diferencia, { sign: true }),
          },
          {
            header: 'Componente',
            cell: (col) =>
              auditState(col) === 'discrepancia' ? (
                <Pill tone="crit">{col.diferenciaEn}</Pill>
              ) : (
                '—'
              ),
          },
          {
            header: 'Estado',
            cell: (col) => {
              const e = estadoPortal(col);
              return (
                <Pill tone={e.tone === 'neutral' ? 'brand' : e.tone}>
                  {e.icon}
                  {e.label}
                </Pill>
              );
            },
          },
          {
            header: 'Abierta',
            numeric: true,
            cell: (col) => (auditState(col) === 'discrepancia' ? `${col.diasAbierta} días` : '—'),
          },
        ]}
        footer={
          <>
            <span>{all.length} colegios · selecciona una fila para filtrar</span>
            <span>Julio 2026</span>
          </>
        }
      />

      <p className="mt-[18px] flex items-start gap-2 rounded-[14px] border border-border bg-surface px-4 py-3 text-[14px] leading-relaxed text-text-muted">
        <ShieldIcon width="16" height="16" aria-hidden="true" className="mt-0.5 shrink-0" />
        Clasificación del sistema, no un veredicto: una diferencia fuera de tolerancia es una
        invitación a revisar la evidencia. La decisión de reclamar es tuya.
      </p>
    </>
  );
}
