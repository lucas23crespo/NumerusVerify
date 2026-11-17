'use client';

import type { ReactNode } from 'react';
import {
  ATTENDANCE_GAP_ALERT,
  attendanceGap,
  attendancePermille,
  auditState,
  auditSummary,
  type Colegio,
  calculadoJulio,
  coincidencePermille,
  colegiosOf,
  formatPermille,
  formatUf,
  largestDiscrepancy,
  monthlySeries,
  netDifference,
  PERIOD_LABEL,
  sepTotal,
  sostenedorById,
  sumComponents,
  totalOf,
  weightedClose,
} from '@/lib/cartera';
import {
  APORTES_NO_PERMANENTES,
  NOVEDADES,
  RELIQUIDACIONES,
  VENCIMIENTOS,
} from '@/lib/home-fixtures';
import { colegioScopeLabel, scopedColegios } from '@/lib/tenant';
import { useTenantScope } from '../shell/tenant-context';
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ErrorIcon,
  MinusIcon,
  MoneyIcon,
  SchoolIcon,
  TrendIcon,
} from '../ui/icons';
import { ControlChip, ExportButton } from './export-button';
import { HeroBars, type HeroSeries } from './hero-bars';
import {
  ActivityCard,
  AttentionCard,
  GaugePanel,
  HomeCard,
  HomeGrid,
  HomeHeading,
  Pill,
  SideStack,
  SummaryStrip,
} from './home-cards';
import { ScopedTable } from './scoped-table';

/** Series colours on the blue gradient, shared by both Homes. */
export const HERO_COLORS = {
  // The approved home's palette, as tokens (globals.css, `--color-hero-*`).
  base: 'var(--color-hero-1)',
  sep: 'var(--color-hero-2)',
  pie: 'var(--color-hero-3)',
  carreraDocente: 'var(--color-hero-6)',
  gratuidad: 'var(--color-hero-4)',
  ficom: 'var(--color-hero-5)',
} as const;

/** The six components of the financing chart, for any set of colegios. */
export function financingSeries(colegios: readonly Colegio[]): HeroSeries[] {
  const months = monthlySeries(colegios);
  const hasGratuidad = colegios.some((col) => col.regimen === 'gratuidad');
  const hasFicom = colegios.some((col) => col.regimen === 'ficom');
  return [
    { key: 'base', label: 'Base', color: HERO_COLORS.base, values: months.map((m) => m.base) },
    { key: 'sep', label: 'SEP', color: HERO_COLORS.sep, values: months.map(sepTotal) },
    { key: 'pie', label: 'PIE', color: HERO_COLORS.pie, values: months.map((m) => m.pie) },
    {
      key: 'carreraDocente',
      label: 'Carrera Docente',
      color: HERO_COLORS.carreraDocente,
      values: months.map((m) => m.carreraDocente),
    },
    {
      key: 'gratuidad',
      label: 'Gratuidad',
      color: HERO_COLORS.gratuidad,
      values: months.map((m) => m.gratuidad),
      ...(hasGratuidad
        ? {}
        : { disabledReason: 'Ningún colegio de la selección está en Gratuidad' }),
    },
    {
      key: 'ficom',
      label: 'FICOM neto',
      color: HERO_COLORS.ficom,
      values: months.map((m) => m.ficomAporte - m.ficomDescuento),
      ...(hasFicom ? {} : { disabledReason: 'Ningún colegio de la selección está en FICOM' }),
    },
  ];
}

/** Portal wording for an audit state. No "Auditor", no "aprobación" (CEO review). */
export function estadoPortal(col: Colegio): {
  label: string;
  tone: 'ok' | 'brand' | 'crit' | 'neutral';
  icon: ReactNode;
} {
  switch (auditState(col)) {
    case 'aprobada':
      return {
        label: 'Conforme',
        tone: 'ok',
        icon: <CheckIcon width="12" height="12" aria-hidden="true" />,
      };
    case 'discrepancia':
      return {
        label: 'Con diferencia',
        tone: 'crit',
        icon: <ErrorIcon width="13" height="13" aria-hidden="true" />,
      };
    case 'sin_auditar':
      return {
        label: 'Sin liquidación',
        tone: 'neutral',
        icon: <MinusIcon width="12" height="12" aria-hidden="true" />,
      };
    default:
      return {
        label: 'En revisión',
        tone: 'brand',
        icon: <ClockIcon width="13" height="13" aria-hidden="true" />,
      };
  }
}

export function PortalHome() {
  const { area, scope } = useTenantScope();
  const all = colegiosOf(scope.sostenedorId);
  const colegios = scopedColegios(scope);
  const sostenedor = scope.sostenedorId ? sostenedorById(scope.sostenedorId) : undefined;
  const scopeName = colegioScopeLabel(scope, area);

  const series = financingSeries(colegios);
  const summary = auditSummary(colegios);
  const largest = largestDiscrepancy(colegios);
  const gaps = colegios.filter((col) => attendanceGap(col) >= ATTENDANCE_GAP_ALERT);
  const vencimientos = VENCIMIENTOS.filter(
    (v) => !v.rbd || colegios.some((col) => col.rbd === v.rbd),
  );
  const julio = sumComponents(colegios.map((col) => col.julio));
  const net = netDifference(colegios);
  const coincidence = coincidencePermille(colegios);

  const exportRows = [
    [
      'Numerus Verify · Portal Cliente',
      sostenedor?.nombre ?? '',
      PERIOD_LABEL,
      'Datos de demostración',
    ],
    ['Selección', scopeName],
    ['Componente', 'UF julio'],
    ['Base', formatUf(julio.base)],
    ['SEP', formatUf(sepTotal(julio))],
    ['PIE', formatUf(julio.pie)],
    ['Carrera Docente', formatUf(julio.carreraDocente)],
    ['Gratuidad', formatUf(julio.gratuidad)],
    ['FICOM neto', formatUf(julio.ficomAporte - julio.ficomDescuento)],
    ['Total', formatUf(totalOf(julio))],
    ['Coincidencia con el pago (%)', formatPermille(coincidence)],
    ['Diferencia calculado − pagado (UF)', formatUf(net, { sign: true })],
  ];

  return (
    <>
      <HomeHeading
        eyebrow="Inteligencia financiera"
        title="Tu operación. Bajo control."
        subtitle={`Visibilidad para decidir. Evidencia para avanzar. · ${scopeName}`}
        actions={
          <>
            <ControlChip icon={<CalendarIcon width="15" height="15" aria-hidden="true" />}>
              Julio de 2026
            </ControlChip>
            <ExportButton filename="numerus-verify-resumen-julio-2026-demo.csv" rows={exportRows} />
          </>
        }
      />

      <HomeGrid>
        <HeroBars
          title="Evolución del financiamiento"
          figureLabel={`Financiamiento calculado · ${PERIOD_LABEL}`}
          series={series}
          note="Barras apiladas · Base, SEP, PIE, Gratuidad y FICOM neto por mes"
        />
        <SideStack>
          <GaugePanel
            title="Verify vs MINEDUC"
            icon={<MoneyIcon width="19" height="19" aria-hidden="true" />}
            permille={coincidence}
            caption={summary.auditados > 0 ? 'del pago coincide' : 'Sin liquidación para comparar'}
            ariaLabel={`Verify vs MINEDUC: ${formatPermille(coincidence)}% del pago coincide con el cálculo`}
            footer={
              <>
                Diferencia <strong>{formatUf(net, { sign: true })} UF</strong>
              </>
            }
            link={{ href: '/verify-mineduc', label: 'Ver detalle' }}
          />
          <AttentionCard
            reviewHref="/verify-mineduc"
            count={summary.discrepancias + gaps.length + vencimientos.length}
            countLabel="asuntos abiertos"
            countNote={`${summary.discrepancias} fuera de tolerancia · ${PERIOD_LABEL}`}
            amountLabel="En evaluación"
            amount={formatUf(summary.montoEnEvaluacion)}
            amountTitle="Suma absoluta de calculado − pagado en las diferencias abiertas"
            segments={[
              { label: 'diferencias de pago', count: summary.discrepancias, tone: 'crit' },
              { label: 'brechas Real vs SIGE', count: gaps.length, tone: 'mod' },
              { label: 'vencimientos', count: vencimientos.length, tone: 'info' },
            ]}
            topCase={
              largest
                ? {
                    eyebrow: `Mayor diferencia · ${largest.diasAbierta} días`,
                    title: largest.nombre,
                    tag: largest.diferenciaEn,
                    amount: `${formatUf(largest.diferencia, { sign: true })} UF`,
                    href: '/verify-mineduc',
                    ariaLabel: `Mayor diferencia: ${largest.nombre}, RBD ${largest.rbd}, ${largest.diferenciaEn}, ${formatUf(largest.diferencia, { sign: true })} UF. Abrir cadena de cálculo`,
                  }
                : null
            }
            note="Clasificación del sistema, no un veredicto. La decisión de reclamar es tuya."
          />
        </SideStack>
      </HomeGrid>

      <SummaryStrip
        label={`Indicadores de ${PERIOD_LABEL}`}
        cells={[
          {
            icon: <SchoolIcon width="16" height="16" aria-hidden="true" />,
            label: 'Asistencia Real',
            value: (
              <>
                {formatPermille(attendancePermille(colegios, 'real'))}
                <small>%</small>
              </>
            ),
            badge: `SIGE ${formatPermille(attendancePermille(colegios, 'sige'))}%`,
            note: 'Fuentes separadas · Real (Elev) y SIGE (MINEDUC)',
          },
          {
            icon: <TrendIcon width="16" height="16" aria-hidden="true" />,
            label: 'Proyección al cierre',
            value: (
              <>
                {formatPermille(weightedClose(colegios))}
                <small>%</small>
              </>
            ),
            note: 'Asistencia Real proyectada a diciembre',
          },
          {
            icon: <MoneyIcon width="16" height="16" aria-hidden="true" />,
            label: 'Diferencia vs MINEDUC',
            value: (
              <>
                {formatUf(net, { sign: true })}
                <small> UF</small>
              </>
            ),
            badge: `${summary.discrepancias} con diferencia`,
            note: `Calculado − pagado · ${PERIOD_LABEL}`,
          },
        ]}
      />

      <HomeGrid className="items-start">
        <ScopedTable
          title="Mis colegios"
          rows={all}
          empty="Este sostenedor no tiene colegios vinculados."
          columns={[
            {
              header: 'Régimen',
              cell: (col) => (
                <Pill tone={col.regimen === 'ficom' ? 'mod' : 'brand'}>
                  {col.regimen === 'ficom' ? 'FICOM' : 'Gratuidad'}
                </Pill>
              ),
            },
            {
              header: 'Asist. Real',
              numeric: true,
              cell: (col) => `${formatPermille(col.asistenciaReal)}%`,
            },
            {
              header: 'Asist. SIGE',
              numeric: true,
              cell: (col) => `${formatPermille(col.asistenciaSige)}%`,
            },
            {
              header: 'Financiamiento · UF',
              numeric: true,
              cell: (col) => formatUf(calculadoJulio(col)),
            },
            {
              header: 'Estado vs MINEDUC',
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
          ]}
          footer={
            <>
              <span aria-live="polite">
                {all.length} colegios ·{' '}
                {formatUf(all.reduce((acc, col) => acc + calculadoJulio(col), 0))} UF en julio
              </span>
              <span>Julio 2026</span>
            </>
          }
        />
        <SideStack>
          <Composition colegios={colegios} />
        </SideStack>
      </HomeGrid>

      <HomeGrid className="items-start">
        <AportesCard colegios={colegios} />
        <ActivityCard
          title="Novedades"
          aside="Julio 2026"
          rows={NOVEDADES.filter((n) => !n.rbd || colegios.some((col) => col.rbd === n.rbd))}
        />
      </HomeGrid>

      <HomeFooter />
    </>
  );
}

/** Julio broken down: SEP in its three parts, FICOM as aporte − descuento = neto. */
function Composition({ colegios }: { colegios: readonly Colegio[] }) {
  const j = sumComponents(colegios.map((col) => col.julio));
  const allFicom = colegios.length > 0 && colegios.every((col) => col.regimen === 'ficom');
  const noFicom = colegios.every((col) => col.regimen !== 'ficom');
  const noGratuidad = colegios.every((col) => col.regimen !== 'gratuidad');

  return (
    <HomeCard title="Composición de julio" aside="UF">
      <dl className="mt-4 text-[14.5px]">
        <Line label="Base" value={formatUf(j.base)} />
        <Line label="SEP" value={formatUf(sepTotal(j))} strong />
        <Line label="Prioritarios" value={formatUf(j.sepPrioritarios)} sub />
        <Line
          label="Preferentes"
          value={allFicom ? 'No elegible' : formatUf(j.sepPreferentes)}
          sub
          muted={allFicom}
        />
        <Line label="Concentración" value={formatUf(j.sepConcentracion)} sub />
        <Line label="PIE" value={formatUf(j.pie)} />
        <Line label="Carrera Docente" value={formatUf(j.carreraDocente)} />
        <Line
          label="Gratuidad"
          value={noGratuidad ? 'No aplica' : formatUf(j.gratuidad)}
          muted={noGratuidad}
        />
        <Line
          label="FICOM neto"
          value={noFicom ? 'No aplica' : formatUf(j.ficomAporte - j.ficomDescuento)}
          strong
          muted={noFicom}
        />
        {!noFicom && (
          <>
            <Line label="Aporte" value={`+${formatUf(j.ficomAporte)}`} sub />
            <Line label="Descuento" value={`−${formatUf(j.ficomDescuento)}`} sub />
          </>
        )}
        <div className="mt-2 flex justify-between border-t border-border pt-2.5 font-medium text-text-strong">
          <dt>Total</dt>
          <dd className="font-data">{formatUf(totalOf(j))}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[12.5px] text-text-muted">
        Preferentes solo con convenio SEP y régimen de Gratuidad; en colegios FICOM figura “No
        elegible”.
      </p>
    </HomeCard>
  );
}

function Line({
  label,
  value,
  sub = false,
  strong = false,
  muted = false,
}: {
  label: string;
  value: string;
  sub?: boolean;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-3 py-1 ${sub ? 'pl-4 text-[13.5px] text-text-muted' : 'text-text'}`}
    >
      <dt className={strong ? 'font-medium' : undefined}>{label}</dt>
      <dd className={muted ? 'text-text-faint' : 'font-data'}>{value}</dd>
    </div>
  );
}

/** SNED, Mantenimiento, Pro Retención and the reliquidaciones — never in the monthly figure. */
export function AportesCard({ colegios }: { colegios: readonly Colegio[] }) {
  const n = colegios.length;
  return (
    <HomeCard title="Aportes no permanentes y reliquidaciones" aside="Fuera del monto mensual">
      <table className="mt-4 w-full border-collapse text-left text-[14.5px]">
        <caption className="sr-only">
          Aportes no permanentes y reliquidaciones de la selección
        </caption>
        <thead>
          <tr className="text-[13px] text-text-muted">
            <th scope="col" className="pb-2 font-medium">
              Aporte
            </th>
            <th scope="col" className="pb-2 font-medium">
              Mes de pago
            </th>
            <th scope="col" className="pb-2 font-medium">
              Elegibilidad
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              UF
            </th>
          </tr>
        </thead>
        <tbody>
          {APORTES_NO_PERMANENTES.map((a) => {
            const eligible = colegios.filter((col) => a.montos[col.rbd] !== undefined);
            const monto = eligible.reduce((acc, col) => acc + (a.montos[col.rbd] ?? 0), 0);
            return (
              <tr key={a.nombre} className="border-t border-border">
                <td className="py-2.5">{a.nombre}</td>
                <td className="py-2.5 text-text-muted">{a.mesPago}</td>
                <td className="py-2.5">
                  {n === 1 ? (
                    <Pill tone={eligible.length ? 'ok' : 'brand'}>
                      {eligible.length ? 'Elegible' : 'No elegible'}
                    </Pill>
                  ) : (
                    `${eligible.length} de ${n} colegios`
                  )}
                </td>
                <td className="py-2.5 text-right font-data">
                  {eligible.length ? formatUf(monto) : '—'}
                </td>
              </tr>
            );
          })}
          <tr>
            <th
              scope="rowgroup"
              colSpan={4}
              className="pt-4 pb-1 text-[12px] font-semibold tracking-[1.2px] text-text-muted uppercase"
            >
              Reliquidaciones
            </th>
          </tr>
          {RELIQUIDACIONES.map((r) => {
            const applies = colegios.filter(
              (col) => !r.soloRegimen || col.regimen === r.soloRegimen,
            );
            const monto = applies.reduce((acc, col) => acc + (r.montos[col.rbd] ?? 0), 0);
            return (
              <tr key={r.nombre} className="border-t border-border">
                <td className="py-2.5">{r.nombre}</td>
                <td className="py-2.5 text-text-muted">{r.mes}</td>
                <td className="py-2.5">
                  {applies.length ? `${applies.length} de ${n} colegios` : <Pill>No aplica</Pill>}
                </td>
                <td className="py-2.5 text-right font-data">
                  {applies.length ? formatUf(monto, { sign: true }) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </HomeCard>
  );
}

export function HomeFooter() {
  return (
    <footer className="flex flex-wrap justify-between gap-[18px] px-1 pt-6 text-[13px] text-text-muted">
      <span>Numerus Verify · Auditoría con evidencia</span>
      <span>Datos de demostración del prototipo</span>
    </footer>
  );
}
