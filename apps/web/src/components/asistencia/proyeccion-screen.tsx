'use client';

import { ProjectionChart } from '@/components/charts/projection-chart';
import { useTenantScope } from '@/components/shell/tenant-context';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  ATTENDANCE_MONTHS,
  attendanceSeries,
  formatPermille,
  PROJECTION_MONTHS,
  projectionSeries,
  weightedClose,
} from '@/lib/cartera';
import { SERIES } from '@/lib/demo-data';
import { scopedColegios } from '@/lib/tenant';

/** The chart's floor, tenths of a percent: attendance lives in a narrow band. */
const FLOOR = 850;
/** Half-width of the shaded band around the projection, tenths of a point. */
const BAND = 6;

const pp = (v: number) => `${v >= 0 ? '+' : '−'}${formatPermille(Math.abs(v))} pp`;

/**
 * Where Real attendance is heading by December, for the chosen scope. The line
 * from July to each colegio's year-close fixture is a straight interpolation
 * between two demo points — the forecasting model itself is open decision D-09.
 */
export function ProyeccionScreen() {
  const { scope } = useTenantScope();
  const colegios = scopedColegios(scope);
  const history = attendanceSeries(colegios);
  const july = history[history.length - 1] ?? 0;
  const projected = projectionSeries(colegios);
  const close = weightedClose(colegios);
  const below = colegios.filter((col) => col.proyeccionCierre < 900).length;

  const shift = (values: readonly number[]) => values.map((v) => Math.max(v - FLOOR, 0));
  const withJoin = [july, ...projected];

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: `${formatPermille(july)}%`,
            label: 'Asistencia Real de julio',
            note: 'Último mes cerrado',
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${formatPermille(close)}%`,
            label: 'Proyección al cierre',
            note: 'Diciembre 2026',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: pp(close - july),
            label: 'Variación esperada',
            note: 'Julio → diciembre',
            tone: close >= july ? 'ok' : 'warning',
            accent: SERIES.ok,
          },
          {
            value: String(below),
            label: 'Colegios bajo 90%',
            note: 'Al cierre proyectado',
            tone: below ? 'warning' : 'neutral',
            accent: SERIES.warning,
          },
        ]}
      />

      <Panel
        title="Asistencia Real: histórico y proyección"
        subtitle="Marzo a julio medido · agosto a diciembre proyectado · eje desde 85%"
        className="mb-[18px]"
      >
        <ProjectionChart
          historicLabels={[...ATTENDANCE_MONTHS]}
          projectedLabels={[...PROJECTION_MONTHS]}
          historic={shift(history)}
          base={shift(withJoin)}
          low={shift(withJoin.map((v, i) => (i === 0 ? v : v - BAND)))}
          bandHigh={shift(withJoin.map((v, i) => (i === 0 ? v : v + BAND)))}
          bandLow={shift(withJoin.map((v, i) => (i === 0 ? v : v - BAND)))}
          caption={`Asistencia Real de marzo a julio de 2026 y proyección a diciembre: de ${formatPermille(july)}% a ${formatPermille(close)}%.`}
        />
      </Panel>

      <Panel title="Proyección por colegio" subtitle="Asistencia Real; SIGE no se proyecta">
        <Table caption="Asistencia Real de julio y proyección al cierre por colegio.">
          <thead>
            <tr>
              <Th>Colegio</Th>
              <Th numeric>Real julio</Th>
              <Th numeric>Proyección cierre</Th>
              <Th numeric>Variación</Th>
            </tr>
          </thead>
          <tbody>
            {colegios.map((col) => (
              <Tr key={col.rbd}>
                <Td className="whitespace-nowrap">
                  <span className="font-medium text-text-strong">{col.nombre}</span>
                  <span className="block text-[12.5px] text-text-muted">RBD {col.rbd}</span>
                </Td>
                <Td numeric>{formatPermille(col.asistenciaReal)}%</Td>
                <Td numeric className="font-semibold text-text-strong">
                  {formatPermille(col.proyeccionCierre)}%
                </Td>
                <Td numeric className="text-text-muted">
                  {pp(col.proyeccionCierre - col.asistenciaReal)}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
        <p className="mt-4 rounded-[14px] border border-border bg-surface-sunk px-3.5 py-3 text-[14px] leading-relaxed text-text-muted">
          Proyección de demostración: une julio con el cierre esperado de cada colegio en línea
          recta. El modelo de proyección (predictivo o simulador) es una decisión pendiente.
        </p>
      </Panel>
    </>
  );
}
