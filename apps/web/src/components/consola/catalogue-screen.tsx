import Link from 'next/link';
import { PageHeader } from '@/components/shell/page-header';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import type { CatalogueScreen } from '@/lib/consola-catalogos';
import { NormBadge } from './pieces';

/**
 * The shared shape of the three versioned catalogues: Factores, Reglas and
 * Parámetros.
 *
 * Everything a catalogue screen does is here — the metric strip, the toolbar,
 * the table beside its detail drawer, the pagination footer and the quick
 * actions — and each route supplies only its columns and rows. See the header
 * of `consola-catalogos.ts` for why they are one component.
 *
 * The filters render as disabled `<select>`s with a single option, which is
 * what they are in the mockup: nothing is wired to a query yet. Marking them
 * disabled rather than leaving them live is the honest version — a filter that
 * silently does nothing is worse than one that says it is not ready.
 */
export function CatalogueScreenView({
  screen,
  activeTab = 0,
}: {
  screen: CatalogueScreen;
  /** Which of `screen.tabs` this route shows. */
  activeTab?: number;
}) {
  return (
    <>
      <PageHeader
        breadcrumb={screen.breadcrumb}
        title={screen.title}
        subtitle={screen.subtitle}
        action={<Button variant="primary">+ Nuevo cambio normativo</Button>}
      />

      <KpiStrip entries={screen.kpis} />

      {screen.tabs && (
        <nav aria-label="Catálogo" className="mb-4 flex flex-wrap gap-1 border-b border-border">
          {screen.tabs.map((tab, index) => {
            const current = index === activeTab;
            const href = screen.tabHrefs?.[index];
            const base = '-mb-px border-b-2 px-4 py-2.5 text-[14px] font-semibold';
            if (current) {
              return (
                <span
                  key={tab}
                  aria-current="page"
                  className={`${base} border-b-brand text-text-strong`}
                >
                  {tab}
                </span>
              );
            }
            if (href) {
              return (
                <Link
                  key={tab}
                  href={href}
                  className={`${base} border-b-transparent text-text-muted transition-colors hover:text-text-strong`}
                >
                  {tab}
                </Link>
              );
            }
            return (
              <span
                key={tab}
                title="Vista no diseñada todavía"
                className={`${base} cursor-not-allowed border-b-transparent text-text-faint`}
              >
                {tab}
              </span>
            );
          })}
        </nav>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
        <Panel className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <TextInput
              type="search"
              aria-label={screen.searchPlaceholder}
              placeholder={screen.searchPlaceholder}
              className="max-w-[340px]"
            />
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            {screen.filters.map((filter) => (
              <select
                key={filter}
                disabled
                aria-label={filter}
                title="Filtro no conectado en el prototipo"
                className="cursor-not-allowed rounded-control border border-border bg-surface-sunk px-3 py-1.5 text-[12px] text-text-muted"
              >
                <option>{filter}</option>
              </select>
            ))}
          </div>

          <Table caption={`${screen.title}: catálogo vigente con su estado y vigencia.`}>
            <thead>
              <tr>
                {screen.headers.map((header, index) => (
                  <Th key={header} numeric={screen.numericColumns.includes(index)}>
                    {header}
                  </Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {screen.rows.map((row) => (
                <Tr key={row.code}>
                  <Td className="font-data whitespace-nowrap text-text-strong">{row.code}</Td>
                  <Td>
                    <span className="block font-semibold text-text-strong">{row.name}</span>
                    {row.description && (
                      <span className="mt-0.5 block text-[11px] text-text-muted">
                        {row.description}
                      </span>
                    )}
                  </Td>
                  {row.cells.map((cell, index) => (
                    // Keyed by the column header — a stable identity that also
                    // says what the cell is. Offset by two for Código + Nombre.
                    <Td
                      key={screen.headers[index + 2]}
                      numeric={screen.numericColumns.includes(index + 2)}
                    >
                      {cell}
                    </Td>
                  ))}
                  <Td>
                    <NormBadge state={row.state} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 font-data text-[11px] text-text-faint uppercase">
            <span>
              Mostrando 1 a {screen.rows.length} de {screen.totalRows}
            </span>
            <span>Página 1 de {screen.totalPages}</span>
          </div>
        </Panel>

        <Panel
          title={screen.drawer.title}
          className="xl:sticky xl:top-24"
          tag={<NormBadge state={screen.drawer.state} />}
        >
          <p className="font-data text-[12px] text-brand-ink">{screen.drawer.code}</p>
          <p className="mt-1 mb-3 font-data text-[10.5px] text-text-faint">
            {screen.drawer.version}
          </p>

          {/* Only the first drawer tab has content in the mockup. The rest are
              rendered so the shape is honest about what the real screen holds,
              and disabled so they cannot pretend to switch. */}
          <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1 border-b border-border pb-2">
            {screen.drawer.tabs.map((tab, index) => (
              <span
                key={tab}
                className={
                  index === 0
                    ? 'text-[11.5px] font-semibold text-text-strong'
                    : 'cursor-not-allowed text-[11.5px] font-semibold text-text-faint'
                }
                title={index === 0 ? undefined : 'Vista no diseñada todavía'}
              >
                {tab}
              </span>
            ))}
          </div>

          {screen.drawer.values && (
            <>
              <p className="mb-2 font-data text-[10px] tracking-[0.05em] text-text-faint uppercase">
                {screen.drawer.valuesLabel}
              </p>
              <div
                className={`mb-3 grid gap-2 ${
                  screen.drawer.values.length === 1 ? 'grid-cols-1' : 'grid-cols-3'
                }`}
              >
                {screen.drawer.values.map((value) => (
                  <div
                    key={value.label}
                    className="rounded-control border border-border bg-surface-sunk p-2.5 text-center"
                  >
                    <p className="font-data text-[9px] text-text-faint uppercase">{value.label}</p>
                    <p className="mt-1 font-display text-[15px] font-semibold tabular-nums text-text-strong">
                      {value.value}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {screen.drawer.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 border-b border-border py-2 text-[12px] last:border-b-0"
            >
              <span className="text-text-muted">{row.label}</span>
              <span className="text-right font-semibold text-text-strong">{row.value}</span>
            </div>
          ))}

          <div className="mt-4 grid gap-2">
            <Button variant="primary" className="justify-center">
              {screen.drawer.primaryAction}
            </Button>
            <Button className="justify-center">{screen.drawer.secondaryAction}</Button>
          </div>
        </Panel>
      </div>

      <Panel title="Acciones rápidas" className="mt-4">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {screen.quickActions.map((action) => (
            <Card key={action.label} className="bg-surface-sunk p-3.5">
              <p className="text-[12px] font-semibold text-text-strong">{action.label}</p>
              <p className="mt-1 text-[10.5px] leading-snug text-text-muted">{action.note}</p>
            </Card>
          ))}
        </div>
      </Panel>
    </>
  );
}
