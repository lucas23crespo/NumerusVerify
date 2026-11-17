'use client';

import { useTenantScope } from '@/components/shell/tenant-context';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { ArrowRightIcon, CheckIcon, ClockIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  ATTENDANCE_MONTHS,
  attendancePermille,
  attendanceSeries,
  DIAS_JULIO,
  formatPermille,
  formatUf,
  matriculaOf,
} from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { SERIES } from '@/lib/demo-data';
import { RELIQUIDACIONES } from '@/lib/home-fixtures';
import { scopedColegios } from '@/lib/tenant';

/**
 * The averaging window, in months. A DEMO PARAMETER: the real averaging rules
 * are configuration that has to be versioned with validity and frozen into the
 * snapshot (CLAUDE.md rule #3), and that versioning does not exist yet.
 */
const WINDOW = 3;

const FULL = { Mar: 'Marzo', Abr: 'Abril', May: 'Mayo', Jun: 'Junio', Jul: 'Julio' } as const;
const PAY_MONTHS = ['Mayo', 'Junio', 'Julio', 'Agosto'] as const;

/**
 * Mean of up to `WINDOW` months before `end` (exclusive), tenths of a percent.
 * Mayo has only March and April behind it, so its window is shorter.
 */
function windowMean(series: readonly number[], end: number): number {
  const slice = series.slice(Math.max(0, end - WINDOW), end);
  return Math.round(slice.reduce((a, b) => a + b, 0) / slice.length);
}

/**
 * How Real attendance becomes the average applied in each pay month, for the
 * colegio chosen in the rail. Every value comes from the same courses as the
 * Asistencia screen.
 */
export function PromediosScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const series = attendanceSeries(colegios);
  const months = ATTENDANCE_MONTHS.map((m) => FULL[m]);
  // Pay month i uses the months ending just before it: Mayo ← Mar–Abr, Junio ← Mar–May, …
  const rows = PAY_MONTHS.map((month, i) => {
    const end = WINDOW - 1 + i;
    return {
      month: `${month} 2026`,
      base: months.slice(Math.max(0, end - WINDOW), end).join(', '),
      average: windowMean(series, end),
      // The June reliquidación is still open in the demo fixtures.
      pending: month === 'Junio' && RELIQUIDACIONES.some((r) => r.mes === 'Junio'),
    };
  });
  const applicable = rows[rows.length - 1]?.average ?? 0;
  // What the open June reliquidación moves for the colegios in scope, in dUF.
  const junio = RELIQUIDACIONES.find((r) => r.mes === 'Junio');
  const impact = colegios.reduce((sum, col) => sum + (junio?.montos[col.rbd] ?? 0), 0);

  const chain = [
    {
      label: 'Asistencia Real',
      value: `${formatPermille(attendancePermille(colegios, 'real'))}%`,
      detail: 'Julio 2026',
    },
    { label: 'Días trabajados', value: String(DIAS_JULIO), detail: 'Del mes' },
    {
      label: 'Matrícula',
      value: matriculaOf(colegios).toLocaleString('es-CL'),
      detail: `${colegios.length} ${colegios.length === 1 ? 'colegio' : 'colegios'}`,
    },
    {
      label: 'Promedio calculado',
      value: `${formatPermille(applicable)}%`,
      detail: 'Mayo + Junio + Julio',
    },
    {
      label: 'Promedio aplicable',
      value: `${formatPermille(applicable)}%`,
      detail: 'Usado en agosto',
    },
  ];

  return (
    <>
      <Panel
        title="Cómo se calcula tu promedio"
        subtitle={`Agosto usa el promedio de asistencia Real de mayo, junio y julio — ventana de ${WINDOW} meses`}
        className="mb-[18px]"
      >
        {/* An ordered list: the steps have an order, and the order is the point. */}
        <ol className="flex flex-wrap items-stretch gap-2">
          {chain.map((link, index) => (
            <li key={link.label} className="flex min-w-[150px] flex-1 items-center gap-2">
              <div className="min-w-0 flex-1 rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3">
                <p className="text-[12px] font-semibold tracking-[1.2px] text-text-muted uppercase">
                  {index + 1} · {link.label}
                </p>
                <p className="mt-1 text-[22px] font-medium tracking-[-0.6px] tabular-nums text-text-strong">
                  {link.value}
                </p>
                <p className="mt-0.5 text-[13px] text-text-muted">{link.detail}</p>
              </div>
              {index < chain.length - 1 && (
                <ArrowRightIcon
                  width="14"
                  height="14"
                  aria-hidden="true"
                  className="shrink-0 text-text-faint"
                />
              )}
            </li>
          ))}
        </ol>
        <p className="mt-4 rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3 text-[14px] leading-relaxed text-text-muted">
          El promedio se obtiene de la asistencia Real de los últimos {WINDOW} meses cerrados.{' '}
          <span className="font-medium text-text-strong">No se digita manualmente.</span> En el
          prototipo la ventana de {WINDOW} meses es un parámetro de demostración; la regla vigente
          se versiona con su fecha de vigencia.
        </p>
      </Panel>

      <KpiStrip
        entries={[
          {
            value: `${formatPermille(applicable)}%`,
            label: 'Promedio aplicable actual',
            note: 'Agosto 2026',
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: String(rows.filter((r) => r.pending).length),
            label: 'Reliquidación pendiente',
            note: 'Junio 2026',
            tone: 'warning',
            accent: SERIES.warning,
          },
          {
            value: String(WINDOW),
            label: 'Meses considerados',
            note: 'May · Jun · Jul',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${formatUf(impact, { sign: true })} UF`,
            label: 'Impacto en financiamiento',
            note: 'Reliquidación de junio',
            tone: impact < 0 ? 'error' : 'ok',
            accent: SERIES.sep,
          },
        ]}
      />

      <Panel title="Promedio por mes de pago" subtitle="Provisional (se reliquida) vs. definitivo">
        <Table caption="Promedio aplicado en cada mes de pago, con los meses base que lo componen y si ya es definitivo.">
          <thead>
            <tr>
              <Th>Mes de pago</Th>
              <Th>Meses base</Th>
              <Th numeric>Promedio aplicado</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <Tr key={row.month}>
                <Td className="font-medium whitespace-nowrap text-text-strong">{row.month}</Td>
                <Td>{row.base}</Td>
                <Td
                  numeric
                  className={cn(
                    'font-semibold',
                    row.pending ? 'text-state-warning-ink' : 'text-text-strong',
                  )}
                >
                  {formatPermille(row.average)}%
                </Td>
                <Td>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[15px] py-1 pr-[9px] pl-[7px] text-[13px] font-medium',
                      row.pending
                        ? 'bg-state-warning-wash text-state-warning-ink'
                        : 'bg-state-ok-wash text-state-ok-ink',
                    )}
                  >
                    {row.pending ? (
                      <ClockIcon width="13" height="13" aria-hidden="true" />
                    ) : (
                      <CheckIcon width="12" height="12" aria-hidden="true" />
                    )}
                    {row.pending ? 'Reliquidación pendiente' : 'Definitivo'}
                  </span>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
