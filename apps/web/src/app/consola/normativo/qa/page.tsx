import type { Metadata } from 'next';
import { NormBadge } from '@/components/consola/pieces';
import { PageHeader } from '@/components/shell/page-header';
import { CompareThree, KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { QA_COVERAGE, QA_KPIS, QA_ROWS, QA_SELECTED } from '@/lib/consola-versionado';

export const metadata: Metadata = { title: 'QA y Validación — Consola Numerus Verify' };

/**
 * QA: the suite that proves the model calculates what the law says.
 *
 * The `Dif.` column is the one that matters — every row that is not `0,00` is
 * either a bug in the engine or a misread of the rule, and there is no third
 * option. It is the only column with a state colour on the number itself.
 */
export default function QaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Gobierno normativo', 'QA y validación']}
        title="QA y Validación"
        subtitle="Validación del modelo normativo mediante casos de prueba y escenarios reales."
        action={<Button variant="primary">Ejecutar suite</Button>}
      />

      <KpiStrip entries={QA_KPIS} />

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
        <Panel
          title="Ejecuciones"
          subtitle="Última corrida de la suite contra la versión vigente."
          className="min-w-0 border-t-2 border-t-[var(--color-series-1)]"
        >
          <Table caption="Casos de prueba con el valor esperado, el calculado por Verify y su diferencia.">
            <thead>
              <tr>
                <Th>ID</Th>
                <Th>Descripción</Th>
                <Th>Motor</Th>
                <Th>Período</Th>
                <Th numeric>Esperado</Th>
                <Th numeric>Verify</Th>
                <Th numeric>Dif.</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {QA_ROWS.map((row) => {
                const clean = row.diff === '0,00';
                return (
                  <Tr key={row.id}>
                    <Td className="font-mono whitespace-nowrap text-text-strong">{row.id}</Td>
                    <Td>
                      <span className="block font-semibold text-text-strong">{row.name}</span>
                      <span className="mt-0.5 block text-[11px] text-text-muted">
                        {row.description}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap">{row.motor}</Td>
                    <Td className="whitespace-nowrap">{row.periodo}</Td>
                    <Td numeric>{row.esperado}</Td>
                    <Td numeric>{row.verify}</Td>
                    <Td
                      numeric
                      className={
                        clean ? 'text-state-ok-ink' : 'font-semibold text-state-warning-ink'
                      }
                    >
                      {row.diff}
                    </Td>
                    <Td>
                      <NormBadge state={row.state} />
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </Panel>

        <Panel
          title={QA_SELECTED.title}
          tag={<NormBadge state={QA_SELECTED.state} />}
          className="border-t-2 border-t-[var(--color-series-5)] xl:sticky xl:top-24"
        >
          <p className="mb-3 font-mono text-[12px] text-brand-ink">{QA_SELECTED.id}</p>

          <CompareThree
            verify={QA_SELECTED.verify}
            mineduc={QA_SELECTED.esperado}
            diff={QA_SELECTED.diff}
            diffTone="ok"
            labels={['Verify', 'Esperado', 'Diferencia']}
          />

          <div className="mt-4">
            {QA_SELECTED.rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 border-b border-border py-2 text-[12px] last:border-b-0"
              >
                <span className="text-text-muted">{row.label}</span>
                <span className="font-semibold text-text-strong">{row.value}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel
          title="Cobertura de pruebas por motor"
          subtitle="Casos aprobados sobre el total de la suite de cada motor."
          className="border-t-2 border-t-[var(--color-series-2)]"
        >
          {QA_COVERAGE.map((engine) => {
            const pct = Math.round((engine.passed / engine.total) * 100);
            const complete = engine.passed === engine.total;
            return (
              <div key={engine.label} className="flex items-center gap-3 py-2">
                <span className="w-[130px] shrink-0 text-[11.5px] text-text">{engine.label}</span>
                {/* A real `<progress>`: it announces its value to assistive tech
                    and needs no `role`/`aria-valuenow` triplet to do it. */}
                <progress
                  value={engine.passed}
                  max={engine.total}
                  aria-label={`${engine.label}: ${engine.passed} de ${engine.total} casos aprobados`}
                  className={`h-2 flex-1 overflow-hidden rounded-capsule [&::-webkit-progress-bar]:bg-surface-hover [&::-webkit-progress-value]:rounded-capsule ${
                    complete
                      ? '[&::-webkit-progress-value]:bg-[var(--color-state-ok)]'
                      : '[&::-webkit-progress-value]:bg-[var(--color-state-warning)]'
                  }`}
                />
                <span className="w-[60px] shrink-0 text-right font-mono text-[11px] text-text-muted">
                  {engine.passed}/{engine.total}
                </span>
                <span className="w-[38px] shrink-0 text-right font-mono text-[11px] text-text-faint">
                  {pct}%
                </span>
              </div>
            );
          })}
        </Panel>

        <Panel title="Resumen de calidad" className="border-t-2 border-t-[var(--color-series-6)]">
          <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-[12.5px]">
            <span className="text-text-muted">Casos aprobados</span>
            <span className="font-mono font-semibold text-state-ok-ink">118 / 126</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-[12.5px]">
            <span className="text-text-muted">En revisión</span>
            <span className="font-mono font-semibold text-state-warning-ink">6</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-[12.5px]">
            <span className="text-text-muted">Reglas sin prueba asociada</span>
            <span className="font-mono font-semibold text-state-warning-ink">1</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5 text-[12.5px]">
            <span className="text-text-muted">Inconsistencias detectadas</span>
            <span className="font-mono font-semibold text-state-ok-ink">0</span>
          </div>
          <p className="mt-3 rounded-control border border-border bg-surface-sunk p-3 text-[11.5px] leading-relaxed text-text-muted">
            Una prueba en revisión no bloquea el cálculo, pero sí la publicación de una nueva
            versión normativa: ninguna versión se publica con casos abiertos sobre los motores que
            toca.
          </p>
        </Panel>
      </div>
    </>
  );
}
