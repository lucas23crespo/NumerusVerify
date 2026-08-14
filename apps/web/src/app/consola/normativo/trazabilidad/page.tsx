import type { Metadata } from 'next';
import Link from 'next/link';
import { NormBadge } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { CheckIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  TRACE_COMPARISON,
  TRACE_DOCS,
  TRACE_FORMULA,
  TRACE_QUERY,
  TRACE_RESULT,
  TRACE_ROWS,
  TRACE_STEPS,
  TRACE_VALIDATIONS,
} from '@/lib/consola-trazabilidad';

export const metadata: Metadata = { title: 'Trazabilidad — Consola Numerus Verify' };

/**
 * Trazabilidad — the screen the whole product is an argument for.
 *
 * Every monto Verify produces can be walked back through seven steps to the
 * attendance record it came from, naming the rule, factor and parameter used at
 * each one. That is the difference between "the system says $42.483.292" and
 * "here is why, and you can redo the arithmetic yourself".
 *
 * Which is also why the formula panel prints the value of every symbol from
 * this run beside its meaning. A formula in abstract symbols is not evidence.
 */
export default function TrazabilidadPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Gobierno normativo', 'Trazabilidad']}
        title="Trazabilidad"
        subtitle="Seguimiento completo del cálculo desde la asistencia hasta el resultado final."
        action={<Button variant="primary">+ Nueva consulta</Button>}
      />

      <Panel
        title="Contexto de la consulta"
        className="mb-4 border-t-2 border-t-[var(--color-series-1)]"
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Colegio', TRACE_QUERY.colegio],
            ['Período', TRACE_QUERY.periodo],
            ['Subvención', TRACE_QUERY.subvencion],
            ['Tipo de cálculo', TRACE_QUERY.tipoCalculo],
            ['Fecha de consulta', TRACE_QUERY.consultadaEl],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[10px] tracking-[0.05em] text-text-faint uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-text-strong">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel
        title="Resultado de la consulta"
        className="mb-4 border-t-2 border-t-[var(--color-series-6)]"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="bg-surface-sunk p-3.5">
            <p className="font-mono text-[9px] text-text-faint uppercase">Resultado Verify</p>
            <p className="mt-1.5 font-display text-[18px] font-semibold tabular-nums text-brand-ink">
              {TRACE_RESULT.verify}
            </p>
          </Card>
          <Card className="bg-surface-sunk p-3.5">
            <p className="font-mono text-[9px] text-text-faint uppercase">Pago MINEDUC</p>
            <p className="mt-1.5 font-display text-[18px] font-semibold tabular-nums text-text-strong">
              {TRACE_RESULT.mineduc}
            </p>
          </Card>
          <Card className="bg-surface-sunk p-3.5">
            <p className="font-mono text-[9px] text-text-faint uppercase">Diferencia</p>
            <p className="mt-1.5 font-display text-[18px] font-semibold tabular-nums text-state-warning-ink">
              {TRACE_RESULT.diff}{' '}
              <span className="text-[11px] font-normal">{TRACE_RESULT.diffPct}</span>
            </p>
          </Card>
          <Card className="bg-surface-sunk p-3.5">
            <p className="mb-1.5 font-mono text-[9px] text-text-faint uppercase">Estado</p>
            <NormBadge state={TRACE_RESULT.state} />
            <p className="mt-1.5 text-[10.5px] text-text-muted">{TRACE_RESULT.stateNote}</p>
          </Card>
          <Card className="bg-surface-sunk p-3.5">
            <p className="font-mono text-[9px] text-text-faint uppercase">Confianza del cálculo</p>
            <p className="mt-1.5 font-display text-[18px] font-semibold tabular-nums text-state-ok-ink">
              {TRACE_RESULT.confidence}%
            </p>
            <progress
              value={TRACE_RESULT.confidence}
              max={100}
              aria-label={`Confianza del cálculo: ${TRACE_RESULT.confidence}%`}
              className="mt-2 h-1.5 w-full overflow-hidden rounded-capsule [&::-webkit-progress-bar]:bg-surface-hover [&::-webkit-progress-value]:rounded-capsule [&::-webkit-progress-value]:bg-[var(--color-state-ok)]"
            />
          </Card>
        </div>
      </Panel>

      <Panel
        title="Flujo de trazabilidad"
        subtitle="Los siete pasos entre la asistencia registrada y el monto pagado."
        className="mb-4 border-t-2 border-t-[var(--color-series-5)]"
      >
        <ol className="flex flex-wrap items-start gap-x-2 gap-y-5 overflow-x-auto py-2">
          {TRACE_STEPS.map((step, index) => (
            <li key={step.title} className="flex min-w-0 items-start gap-2">
              <div className="min-w-[128px] px-1 text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto mb-2 flex size-8 items-center justify-center rounded-capsule font-display text-[13px] font-bold text-white"
                  style={{ background: step.color }}
                >
                  {step.step}
                </span>
                <p className="text-[11.5px] font-semibold text-text-strong">{step.title}</p>
                <p className="mt-1 font-mono text-[12px] font-semibold tabular-nums text-brand-ink">
                  {step.value}
                </p>
                <p className="mt-1 text-[9.5px] leading-snug text-text-muted">{step.sub}</p>
              </div>
              {index < TRACE_STEPS.length - 1 && (
                <span aria-hidden="true" className="pt-2 text-text-faint">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Panel
          title="Vista detallada"
          className="min-w-0 border-t-2 border-t-[var(--color-series-1)]"
        >
          <Table caption="Cada paso del cálculo con su valor y su origen.">
            <thead>
              <tr>
                <Th numeric>Paso</Th>
                <Th>Elemento</Th>
                <Th>Detalle</Th>
                <Th numeric>Valor</Th>
                <Th>Origen</Th>
              </tr>
            </thead>
            <tbody>
              {TRACE_ROWS.map((row) => (
                <Tr key={row.step}>
                  <Td numeric className="text-text-faint">
                    {row.step}
                  </Td>
                  <Td className="font-semibold whitespace-nowrap text-text-strong">
                    {row.element}
                  </Td>
                  <Td className="text-[11.5px]">{row.detail}</Td>
                  <Td numeric className="font-semibold text-text-strong">
                    {row.value}
                  </Td>
                  <Td className="font-mono text-[11px] whitespace-nowrap text-text-muted">
                    {row.origin}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Fórmula aplicada" className="border-t-2 border-t-[var(--color-series-4)]">
            <p className="rounded-control border border-border bg-surface-sunk p-3 text-center font-mono text-[14px] font-semibold text-text-strong">
              {TRACE_FORMULA.expression}
            </p>
            <dl className="mt-3">
              {TRACE_FORMULA.legend.map((entry) => (
                <div
                  key={entry.symbol}
                  className="flex items-baseline gap-2 border-b border-border py-1.5 text-[11.5px] last:border-b-0"
                >
                  <dt className="w-7 shrink-0 font-mono font-bold text-brand-ink">
                    {entry.symbol}
                  </dt>
                  <dd className="flex-1 text-text-muted">{entry.meaning}</dd>
                  <dd className="font-mono font-semibold tabular-nums text-text-strong">
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel
            title="Validaciones ejecutadas"
            className="border-t-2 border-t-[var(--color-series-6)]"
          >
            <ul>
              {TRACE_VALIDATIONS.map((check) => (
                <li
                  key={check}
                  className="flex items-center gap-2 border-b border-border py-2 text-[12px] text-text last:border-b-0"
                >
                  <CheckIcon
                    width="14"
                    height="14"
                    aria-hidden="true"
                    className="shrink-0 text-state-ok-ink"
                  />
                  <span className="flex-1">{check}</span>
                  <span className="font-mono text-[10.5px] font-semibold text-state-ok-ink">
                    OK
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Panel
          title="Comparación de resultados"
          className="border-t-2 border-t-[var(--color-series-2)]"
        >
          <Table caption="Verify contra MINEDUC, por concepto.">
            <thead>
              <tr>
                <Th>Concepto</Th>
                <Th numeric>Verify</Th>
                <Th numeric>MINEDUC</Th>
                <Th numeric>Diferencia</Th>
              </tr>
            </thead>
            <tbody>
              {TRACE_COMPARISON.map((row) => (
                <Tr key={row.concept}>
                  <Td className="font-semibold text-text-strong">{row.concept}</Td>
                  <Td numeric>{row.verify}</Td>
                  <Td numeric>{row.mineduc}</Td>
                  <Td
                    numeric
                    className={
                      row.diff === '$0' ? 'text-text-muted' : 'font-semibold text-state-warning-ink'
                    }
                  >
                    {row.diff}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <Panel
          title="Documentación relacionada"
          className="border-t-2 border-t-[var(--color-series-3)]"
        >
          {/* Not `<a download>`: nothing generates these files yet. A link that
              downloads nothing is the kind of detail that makes a demo feel
              broken, so they are listed as what they will be. */}
          <ul>
            {TRACE_DOCS.map((doc) => (
              <li
                key={doc}
                className="flex items-center justify-between gap-3 border-b border-border py-2.5 text-[12px] last:border-b-0"
              >
                <span className="text-text">{doc}</span>
                <span className="font-mono text-[10.5px] text-text-faint">Pendiente</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-border pt-3">
            <Link
              href="/consola/normativo/qa"
              className="flex items-center justify-between gap-3 py-1.5 text-[12px] text-text transition-colors hover:text-text-strong"
            >
              Abrir en QA y Validación <span aria-hidden="true">→</span>
            </Link>
            <div className="flex items-center justify-between gap-3 py-1.5 text-[12px] text-text">
              Versión aplicada <NormBadge state="VIGENTE" />
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
