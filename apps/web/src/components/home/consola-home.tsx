'use client';

import type { ReactNode } from 'react';
import {
  auditState,
  auditSummary,
  type Colegio,
  calculadoJulio,
  coincidencePermille,
  colegiosOf,
  formatPermille,
  formatUf,
  largestDiscrepancy,
  PERIOD_LABEL,
  SOSTENEDORES,
  severityOf,
  sostenedorById,
} from '@/lib/cartera';
import { ACTIVIDAD_EQUIPO } from '@/lib/home-fixtures';
import { colegioScopeLabel, scopedColegios, sostenedorScopeLabel } from '@/lib/tenant';
import { useTenantScope } from '../shell/tenant-context';
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ErrorIcon,
  MinusIcon,
  SchoolIcon,
  TrendIcon,
} from '../ui/icons';
import { ControlChip, ExportButton } from './export-button';
import { HeroBars } from './hero-bars';
import {
  ActivityCard,
  AttentionCard,
  GaugePanel,
  HomeGrid,
  HomeHeading,
  Pill,
  SideStack,
  StatusSplit,
  SummaryStrip,
} from './home-cards';
import { financingSeries, HomeFooter } from './portal-home';
import { ScopedTable } from './scoped-table';

export function estadoConsola(col: Colegio): {
  label: string;
  tone: 'ok' | 'brand' | 'crit' | 'mod';
  icon: ReactNode;
} {
  switch (auditState(col)) {
    case 'aprobada':
      return {
        label: 'Conciliado',
        tone: 'ok',
        icon: <CheckIcon width="12" height="12" aria-hidden="true" />,
      };
    case 'pendiente_aprobacion':
      return {
        label: 'Pendiente de aprobación',
        tone: 'brand',
        icon: <ClockIcon width="13" height="13" aria-hidden="true" />,
      };
    case 'en_revision':
      return {
        label: 'En revisión',
        tone: 'brand',
        icon: <ClockIcon width="13" height="13" aria-hidden="true" />,
      };
    case 'discrepancia':
      return severityOf(col) === 'critica'
        ? {
            label: 'Discrepancia crítica',
            tone: 'crit',
            icon: <ErrorIcon width="13" height="13" aria-hidden="true" />,
          }
        : {
            label: 'Discrepancia',
            tone: 'mod',
            icon: <ErrorIcon width="13" height="13" aria-hidden="true" />,
          };
    default:
      return {
        label: 'Sin auditar',
        tone: 'brand',
        icon: <MinusIcon width="12" height="12" aria-hidden="true" />,
      };
  }
}

/**
 * Control general — the Consola's Home. Audit language lives here and only
 * here: approvals, the Auditor's signature, the team's activity.
 */
export function ConsolaHome() {
  const { area, scope } = useTenantScope();
  const pool = colegiosOf(scope.sostenedorId);
  const colegios = scopedColegios(scope);
  const summary = auditSummary(colegios);
  const largest = largestDiscrepancy(colegios);
  const coincidence = coincidencePermille(colegios);
  const coverage = summary.total ? Math.round((summary.auditados * 1000) / summary.total) : 0;
  const scopeName = scope.rbd ? colegioScopeLabel(scope, area) : sostenedorScopeLabel(scope);

  const exportRows = [
    ['Numerus Verify · Consola', scopeName, PERIOD_LABEL, 'Datos de demostración'],
    ['Indicador', 'Valor'],
    ['Colegios auditados', `${summary.auditados} de ${summary.total}`],
    ['Discrepancias abiertas', `${summary.discrepancias} (${summary.criticas} críticas)`],
    ['En evaluación (UF)', formatUf(summary.montoEnEvaluacion)],
    ['Coincidencia calculado vs. pagado (%)', formatPermille(coincidence)],
    ['Pendientes de aprobación', summary.pendientes],
  ];

  return (
    <>
      <HomeHeading
        eyebrow="Control general"
        title="Tu cartera. Bajo control."
        subtitle={
          scope.sostenedorId
            ? `${scopeName} · ${pool.length} colegios`
            : `Cartera asignada · ${SOSTENEDORES.length} sostenedores · ${pool.length} colegios`
        }
        actions={
          <>
            <ControlChip icon={<CalendarIcon width="15" height="15" aria-hidden="true" />}>
              Julio de 2026
            </ControlChip>
            <ExportButton
              filename="numerus-verify-control-general-julio-2026-demo.csv"
              rows={exportRows}
            />
          </>
        }
      />

      <HomeGrid>
        <HeroBars
          title="Monto de la cartera por mes"
          figureLabel={`Monto calculado · ${PERIOD_LABEL}`}
          series={financingSeries(colegios)}
          note="Barras apiladas · Base, SEP, PIE, Gratuidad y FICOM neto por mes"
        />
        <SideStack>
          <GaugePanel
            title="Cobertura de auditoría"
            icon={<SchoolIcon width="19" height="19" aria-hidden="true" />}
            permille={coverage}
            caption="Cobertura activa"
            ariaLabel={`Cobertura de auditoría: ${summary.auditados} de ${summary.total} colegios, ${formatPermille(coverage)}%`}
            footer={
              <>
                <strong>{summary.auditados}</strong> auditados ·{' '}
                <strong>{summary.total - summary.auditados}</strong> pendientes
              </>
            }
            link={{ href: '/consola/clientes/colegios', label: 'Ver colegios' }}
          />
          <AttentionCard
            reviewHref="/consola/clientes"
            count={summary.discrepancias}
            countLabel="discrepancias abiertas"
            countNote="fuera de tolerancia"
            amountLabel="En evaluación"
            amount={formatUf(summary.montoEnEvaluacion)}
            amountTitle="Suma absoluta de calculado − pagado"
            segments={[
              { label: 'críticas', count: summary.criticas, tone: 'crit' },
              { label: 'moderadas', count: summary.moderadas, tone: 'mod' },
            ]}
            topCase={
              largest
                ? {
                    eyebrow: `Mayor diferencia · ${largest.diasAbierta} días`,
                    title: largest.nombre,
                    tag: largest.diferenciaEn,
                    amount: `${formatUf(largest.diferencia, { sign: true })} UF`,
                    href: `/consola/clientes/${largest.sostenedorId}`,
                    ariaLabel: `Mayor diferencia: ${largest.nombre}, RBD ${largest.rbd}, ${largest.diferenciaEn}, ${formatUf(largest.diferencia, { sign: true })} UF. Abrir cadena de cálculo`,
                  }
                : null
            }
            note="Clasificación del sistema, no un veredicto · decide un Auditor."
          />
        </SideStack>
      </HomeGrid>

      <SummaryStrip
        label={`Indicadores de ${PERIOD_LABEL}`}
        cells={[
          {
            icon: <SchoolIcon width="16" height="16" aria-hidden="true" />,
            label: 'Colegios auditados',
            value: (
              <>
                {summary.auditados} <small>/ {summary.total}</small>
              </>
            ),
            badge: `${formatPermille(coverage)}%`,
            progress: coverage,
          },
          {
            icon: <TrendIcon width="16" height="16" aria-hidden="true" />,
            label: 'Coincidencia calculado vs. pagado',
            value: (
              <>
                {formatPermille(coincidence)}
                <small>%</small>
              </>
            ),
            note: 'Medido en UF sobre los colegios auditados',
          },
          {
            icon: <ClockIcon width="16" height="16" aria-hidden="true" />,
            label: 'Pendientes de aprobación',
            value: summary.pendientes,
            badge: 'dentro de tolerancia',
            note: 'Clasificados por el sistema · esperan firma del Auditor',
          },
        ]}
      />

      <HomeGrid className="items-start">
        <ScopedTable
          title="Últimas auditorías"
          rows={pool}
          empty="Sin colegios en esta selección."
          columns={[
            // Redundant once a sostenedor is chosen, and the widest column.
            ...(scope.sostenedorId
              ? []
              : [
                  {
                    header: 'Sostenedor',
                    cell: (col: Colegio) => (
                      <span className="block max-w-[170px] truncate text-[14px] text-text-muted">
                        {sostenedorById(col.sostenedorId)?.nombre}
                      </span>
                    ),
                  },
                ]),
            { header: 'Monto · UF', numeric: true, cell: (col) => formatUf(calculadoJulio(col)) },
            {
              header: 'Diferencia · UF',
              numeric: true,
              cell: (col) =>
                auditState(col) === 'sin_auditar' ? '—' : formatUf(col.diferencia, { sign: true }),
            },
            {
              header: 'Estado',
              cell: (col) => {
                const e = estadoConsola(col);
                return (
                  <Pill tone={e.tone}>
                    {e.icon}
                    {e.label}
                  </Pill>
                );
              },
            },
          ]}
          footer={
            <>
              <span aria-live="polite">{pool.length} colegios en la selección</span>
              <span>Julio 2026</span>
            </>
          }
        />
        <SideStack>
          <StatusSplit
            title="Estado de auditorías"
            parts={[
              { label: 'Conciliados', count: summary.aprobadas, color: '#2057ed' },
              { label: 'Pendientes de aprobación', count: summary.pendientes, color: '#5b8dff' },
              { label: 'En revisión', count: summary.enRevision, color: '#a493ff' },
              {
                label: 'Discrepancia',
                count: summary.discrepancias,
                color: 'var(--color-state-error)',
              },
            ]}
            foot="La conciliación requiere aprobación humana."
            link={{ href: '/consola/clientes', label: 'Ver detalle' }}
          />
          <ActivityCard
            title="Actividad reciente"
            aside="Julio 2026"
            rows={ACTIVIDAD_EQUIPO.filter(
              (a) => !a.rbd || colegios.some((col) => col.rbd === a.rbd),
            )}
          />
        </SideStack>
      </HomeGrid>

      <HomeFooter />
    </>
  );
}
