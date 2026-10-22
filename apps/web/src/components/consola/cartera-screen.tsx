'use client';

import Link from 'next/link';
import { NormBadge } from '@/components/consola/pieces';
import { useTenantScope } from '@/components/shell/tenant-context';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Card, Panel } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { auditSummary, COLEGIOS, colegiosOf, formatUf } from '@/lib/cartera';
import { CLIENT_ROWS } from '@/lib/consola-clientes';
import { SERIES } from '@/lib/demo-data';

const USE_TONE: Record<string, string> = {
  Alto: 'text-state-ok-ink',
  Medio: 'text-text',
  Bajo: 'text-state-warning-ink',
  'Sin actividad': 'text-text-faint',
};

/** "11,2 UF" → 112 dUF. The commercial fixtures are typed as text. */
function parseUf(text: string): number {
  const [whole = '0', decimal = '0'] = text.replace(/[^\d,]/g, '').split(',');
  return Number(whole) * 10 + Number(decimal.slice(0, 1) || '0');
}

/**
 * Cartera Verify — every sostenedor of the role's cartera.
 *
 * The counts are derived from the rows and from the demo cartera, so "22
 * colegios" here is the same 22 as Control general, and a sostenedor chosen in
 * the rail narrows this table like every other Consola screen.
 */
export function CarteraScreen() {
  const { scope } = useTenantScope();
  const rows = scope.sostenedorId
    ? CLIENT_ROWS.filter((row) => row.id === scope.sostenedorId)
    : CLIENT_ROWS;
  const colegios = rows.flatMap((row) => colegiosOf(row.id));
  const mrr = rows.reduce((acc, row) => acc + parseUf(row.mrr), 0);
  const renewSoon = rows.filter((row) => {
    const days = Number.parseInt(row.renovacionDias, 10);
    return Number.isFinite(days) && days <= 180;
  }).length;

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: String(colegios.length),
            label: 'Colegios vinculados',
            note: scope.sostenedorId ? 'Del sostenedor' : `De ${COLEGIOS.length} en mi cartera`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: String(rows.filter((row) => row.estado === 'ACTIVO').length),
            label: 'Clientes activos',
            note: 'Con licencia vigente',
            tone: 'ok',
            accent: SERIES.gratuidad,
          },
          {
            value: String(rows.length),
            label: 'Sostenedores',
            note: 'En la selección',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: String(rows.filter((row) => row.estado === 'EN IMPLEMENTACIÓN').length),
            label: 'En implementación',
            note: 'Licencias en prueba',
            tone: 'neutral',
            accent: SERIES.ficom,
          },
          {
            value: String(renewSoon),
            label: 'Renovaciones próximas',
            note: 'Siguientes 180 días',
            tone: 'warning',
            accent: SERIES.pie,
          },
          {
            value: String(rows.filter((row) => row.pagoTone === 'error').length),
            label: 'Clientes con deuda',
            note: 'En mora',
            tone: 'error',
            accent: SERIES.error,
          },
        ]}
      />

      {/* The commercial line, kept apart from the operational counts above. */}
      <Card className="mb-[18px] grid divide-y divide-border sm:grid-cols-3 sm:divide-y-0">
        {[
          { label: 'MRR Verify', value: `${formatUf(mrr)} UF` },
          { label: 'ARR Verify', value: `${formatUf(mrr * 12)} UF` },
          {
            label: 'MRR por colegio',
            value: colegios.length ? `${formatUf(Math.round(mrr / colegios.length))} UF` : '—',
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="px-[22px] py-4 sm:border-r sm:border-border sm:last:border-r-0"
          >
            <p className="text-[14px] text-text-muted">{metric.label}</p>
            <p className="mt-1 text-[22px] font-medium tracking-[-0.6px] tabular-nums text-text-strong">
              {metric.value}
            </p>
          </div>
        ))}
      </Card>

      <Panel>
        <Table caption="Sostenedores de la cartera, con colegios, discrepancias abiertas, plan, estado de pago y MRR.">
          <thead>
            <tr>
              <Th>Sostenedor</Th>
              <Th>Tipo</Th>
              <Th numeric>Colegios</Th>
              <Th numeric>Discrepancias</Th>
              <Th>Plan / Tarifa</Th>
              <Th>Estado</Th>
              <Th>Estado pago</Th>
              <Th>Renovación</Th>
              <Th>Uso</Th>
              <Th numeric>MRR</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const own = colegiosOf(row.id);
              const s = auditSummary(own);
              return (
                <Tr key={row.id}>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-brand-wash text-[12px] font-semibold text-brand-ink"
                      >
                        {row.initials}
                      </span>
                      <span className="min-w-0">
                        <Link
                          href={`/consola/clientes/${row.id}`}
                          className="block font-medium whitespace-nowrap text-text-strong hover:underline"
                        >
                          {row.name}
                        </Link>
                        <span className="block text-[12.5px] text-text-muted">{row.rut}</span>
                      </span>
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap">{row.tipo}</Td>
                  <Td numeric>
                    <span className="block text-text-strong">{own.length}</span>
                    <span className="block text-[12.5px] text-text-muted">
                      {s.auditados} auditados
                    </span>
                  </Td>
                  <Td
                    numeric
                    className={
                      s.discrepancias ? 'font-semibold text-state-error-ink' : 'text-text-muted'
                    }
                  >
                    {s.discrepancias || '—'}
                  </Td>
                  <Td>
                    <span className="block whitespace-nowrap text-text-strong">{row.plan}</span>
                    <span className="block text-[12.5px] whitespace-nowrap text-text-muted">
                      {row.tarifa}
                    </span>
                  </Td>
                  <Td>
                    <NormBadge state={row.estado} />
                  </Td>
                  <Td
                    className={
                      row.pagoTone === 'ok'
                        ? 'whitespace-nowrap text-state-ok-ink'
                        : 'font-semibold whitespace-nowrap text-state-error-ink'
                    }
                  >
                    {row.pago}
                  </Td>
                  <Td>
                    <span className="block whitespace-nowrap text-text-strong">
                      {row.renovacion}
                    </span>
                    {row.renovacionDias && (
                      <span className="block text-[12.5px] text-text-muted">
                        {row.renovacionDias}
                      </span>
                    )}
                  </Td>
                  <Td className={`whitespace-nowrap ${USE_TONE[row.uso]}`}>{row.uso}</Td>
                  <Td numeric className="font-semibold text-text-strong">
                    {row.mrr}
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
        <p className="mt-4 border-t border-border pt-3 text-[13px] text-text-muted">
          {rows.length} {rows.length === 1 ? 'sostenedor' : 'sostenedores'} · {colegios.length}{' '}
          colegios · datos de demostración
        </p>
      </Panel>
    </>
  );
}
