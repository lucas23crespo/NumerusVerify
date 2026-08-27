import Link from 'next/link';
import { PageHeader } from '@/components/shell/page-header';
import { Panel } from '@/components/ui/card';
import { ArrowRightIcon, CheckIcon, WarningIcon } from '@/components/ui/icons';
import { Sparkline } from '@/components/ui/kpi-card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { SERIES } from '@/lib/demo-data';
import { EVOLUTION_MONTHS, type SubvencionScreen, type TablePanel } from '@/lib/subvenciones';
import { CellBadge, CompareThree, DrawerRow, KpiStrip, RuleNote, SubvencionTabs } from './pieces';

/**
 * One screen for every subvención.
 *
 * SEP and PIE are structural twins in the mockups — same pill row, same
 * five-across metric strip, same composición / por-colegio / evolución stack on
 * the left and the same compare / origin / config stack on the right. Only the
 * rows and the column headers differ. So this is one component taking a
 * `SubvencionScreen`, and the two routes are eight lines each.
 *
 * Building them as two hand-written pages would have meant every future change
 * to the layout landing twice, which is exactly how the mockups' nine sidebars
 * drifted out of sync with each other.
 */
export function SubvencionScreenView({ screen }: { screen: SubvencionScreen }) {
  return (
    <>
      <PageHeader
        breadcrumb={['Financiamiento', 'Mi Financiamiento', screen.code]}
        title={screen.title}
        subtitle={screen.subtitle}
        action={
          <div className="flex items-center gap-2">
            <span className="rounded-capsule bg-brand-wash px-2.5 py-1 font-data text-[10px] font-semibold text-brand-ink">
              {screen.badge}
            </span>
          </div>
        }
      />

      <SubvencionTabs current={screen.code} />

      <KpiStrip entries={screen.kpis} />

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        {/* ---- left column: how the number is built up ---- */}
        <div className="flex min-w-0 flex-col gap-4">
          {screen.composition && <CompositionPanel panel={screen.composition} code={screen.code} />}

          <Panel title={screen.bySchool.title ?? `${screen.code} por colegio`}>
            <Table caption={`${screen.code} desglosado por establecimiento.`}>
              <thead>
                <tr>
                  {screen.bySchool.headers.map((header, index) => (
                    <Th key={header} numeric={index > 1}>
                      {header}
                    </Th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {screen.bySchool.rows.map((row) => (
                  <Tr key={row.colegio}>
                    <Td className="font-semibold whitespace-nowrap text-text-strong">
                      {row.colegio}
                    </Td>
                    {/* Same as above: keyed by column header, not by index. */}
                    {row.cells.map((cell, index) => (
                      <Td key={screen.bySchool.headers[index + 1]} numeric={index > 0}>
                        {typeof cell === 'string' ? (
                          cell
                        ) : (
                          <CellBadge badge={cell.badge} tone={cell.tone} />
                        )}
                      </Td>
                    ))}
                    <Td numeric className="font-semibold text-text-strong">
                      {row.total}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            {screen.bySchool.note && (
              <RuleNote tone={screen.bySchool.note.tone} lead={screen.bySchool.note.lead}>
                {screen.bySchool.note.text}
              </RuleNote>
            )}
          </Panel>

          {screen.secondary && <SecondaryTable panel={screen.secondary} />}

          {screen.evolution && (
            <Panel
              title={`Evolución ${screen.code} (6 meses)`}
              subtitle="Millones de pesos, marzo a agosto 2026"
            >
              {/* The mockup draws a hand-authored `d` attribute here. `Sparkline`
                derives the path from the series instead, so the drawing cannot
                silently disagree with the numbers it claims to plot. */}
              <Sparkline values={screen.evolution} color={SERIES.verify} />
              <ol className="mt-2 flex justify-between font-data text-[10px] text-text-faint">
                {EVOLUTION_MONTHS.map((month) => (
                  <li key={month}>{month}</li>
                ))}
              </ol>
            </Panel>
          )}
        </div>

        {/* ---- right column: is it right, where is it from, how is it set up ---- */}
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title={`Verify vs. MINEDUC — ${screen.code}`}>
            <CompareThree
              verify={screen.compare.verify}
              mineduc={screen.compare.mineduc}
              diff={screen.compare.diff}
              diffTone={screen.compare.diffTone}
            />
            <p
              className={`mt-3 flex items-center gap-2 text-[12px] ${
                screen.compare.diffTone === 'ok' ? 'text-state-ok-ink' : 'text-state-error-ink'
              }`}
            >
              {screen.compare.diffTone === 'ok' ? (
                <CheckIcon width="14" height="14" />
              ) : (
                <WarningIcon width="14" height="14" />
              )}
              {screen.compare.conclusion}
            </p>
          </Panel>

          <Panel title={screen.originTitle ?? '¿De dónde sale este monto?'}>
            <p className="text-[12.5px] leading-relaxed text-text">{screen.origin}</p>
            {/* Routes to the console's trazabilidad screen — the full chain from
                asistencia to result. Not a dead button: this is the single most
                asked question on the page. */}
            <Link
              href="/consola/normativo/trazabilidad"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-[12px] font-medium text-text transition-colors hover:bg-surface-hover"
            >
              Ver detalle técnico
              <ArrowRightIcon width="13" height="13" />
            </Link>
          </Panel>

          <Panel title={screen.configTitle ?? `Configuración ${screen.code} del sostenedor`}>
            {screen.config.map((row) => (
              <DrawerRow key={row.label} label={row.label} value={row.value} tone={row.tone} />
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}

/**
 * The composition table, for the six screens that have one.
 *
 * A component rather than an inline `screen.composition && (…)`: bound to a
 * required prop, the narrowing survives into every property access below,
 * which it does not when the optional is re-read inside the JSX.
 */
function CompositionPanel({ panel, code }: { panel: TablePanel; code: string }) {
  return (
    <Panel title={panel.title ?? `Composición de ${code}`}>
      <Table caption={`Componentes de ${code} con su monto y condición de elegibilidad.`}>
        <thead>
          <tr>
            {panel.headers.map((header, index) => (
              <Th key={header} numeric={index > 0 && index < panel.headers.length - 1}>
                {header}
              </Th>
            ))}
          </tr>
        </thead>
        <tbody>
          {panel.rows.map((row) => (
            <Tr key={row.component}>
              <Td className="font-semibold text-text-strong">{row.component}</Td>
              {/* Cells are a positional tuple, so the column header is
                        their identity — a stable key that also happens to say
                        what the cell is, which `index` never could. Offset by
                        one because column 0 is the row label above. */}
              {row.cells.map((cell, index) => (
                <Td key={panel.headers[index + 1]} numeric>
                  {cell}
                </Td>
              ))}
              {row.note && (
                <Td
                  className={row.flagged ? 'text-[11.5px] text-state-warning-ink' : 'text-[11.5px]'}
                >
                  {row.note}
                </Td>
              )}
            </Tr>
          ))}
        </tbody>
      </Table>
      {panel.note && (
        <RuleNote tone={panel.note.tone} lead={panel.note.lead}>
          {panel.note.text}
        </RuleNote>
      )}
    </Panel>
  );
}

/**
 * The extra table some screens carry below the per-colegio breakdown.
 *
 * Same shape as the composition panel, so it renders through the same code
 * rather than a second near-copy of the same `<Table>`.
 */
function SecondaryTable({ panel }: { panel: TablePanel }) {
  return (
    // Spread rather than `title={panel.title}`: under
    // `exactOptionalPropertyTypes` an explicit `undefined` is not the same as
    // an absent prop, and `Panel` renders no heading when the prop is absent.
    <Panel {...(panel.title ? { title: panel.title } : {})}>
      <Table caption={panel.title ?? 'Detalle adicional'}>
        <thead>
          <tr>
            {panel.headers.map((header, index) => (
              <Th key={header} numeric={index > 0 && index < panel.headers.length - 1}>
                {header}
              </Th>
            ))}
          </tr>
        </thead>
        <tbody>
          {panel.rows.map((row) => (
            <Tr key={row.component}>
              <Td className="font-semibold text-text-strong">{row.component}</Td>
              {row.cells.map((cell, index) => (
                <Td key={panel.headers[index + 1]} numeric>
                  {cell}
                </Td>
              ))}
              {row.note && (
                <Td
                  className={row.flagged ? 'text-[11.5px] text-state-warning-ink' : 'text-[11.5px]'}
                >
                  {row.note}
                </Td>
              )}
            </Tr>
          ))}
        </tbody>
      </Table>
      {panel.note && (
        <RuleNote tone={panel.note.tone} lead={panel.note.lead}>
          {panel.note.text}
        </RuleNote>
      )}
    </Panel>
  );
}
