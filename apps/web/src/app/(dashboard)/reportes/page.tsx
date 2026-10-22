import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { CardChoiceGroup, PillGroup, Toggle } from '@/components/ui/choice';
import { Field, Select, TextInput } from '@/components/ui/form';
import { ArrowRightIcon, CheckIcon, DocumentIcon, WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { colegiosOf, PORTAL_SOSTENEDOR_ID } from '@/lib/cartera';
import {
  GENERATED_REPORTS,
  REPORT_TYPES,
  SCHEDULED_REPORTS,
  VOUCHER_PREVIEW,
} from '@/lib/demo-data';
import { colegioLabel } from '@/lib/tenant';

export const metadata: Metadata = { title: 'Reportes avanzados — Numerus Verify' };

const SCHEDULE_ICON = {
  ok: CheckIcon,
  warning: WarningIcon,
  neutral: DocumentIcon,
} as const;

const SCHEDULE_TONE = {
  ok: 'bg-state-ok-wash text-state-ok',
  warning: 'bg-state-warning-wash text-state-warning',
  neutral: 'bg-surface-hover text-text-muted',
} as const;

/** The Portal's own colegios — the only ones a sostenedor can report on. */
const PORTAL_COLEGIOS = colegiosOf(PORTAL_SOSTENEDOR_ID);

export default function ReportesPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Sistema', 'Reportes avanzados']}
        title="Reportes avanzados"
        subtitle="Construye, programa y exporta reportes personalizados de auditoría y subvenciones"
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,380px)_1fr]">
        <Panel
          title="Constructor de reporte"
          subtitle="Configura el contenido antes de generar"
          className="h-fit"
        >
          <form className="mt-5">
            <Field label="Tipo de reporte">
              <CardChoiceGroup
                label="Tipo de reporte"
                options={REPORT_TYPES}
                defaultSelected="Voucher contable"
              />
            </Field>

            <Field label="Estado del voucher">
              <PillGroup
                label="Estado del voucher"
                mode="single"
                options={['Solo propuestos', 'Aprobados', 'Todos']}
                defaultSelected={['Solo propuestos']}
              />
            </Field>

            <Field label="Periodo">
              <div className="grid grid-cols-2 gap-2.5">
                <TextInput
                  aria-label="Fecha de inicio"
                  defaultValue="01-07-2026"
                  className="font-data text-xs"
                />
                <TextInput
                  aria-label="Fecha de término"
                  defaultValue="31-07-2026"
                  className="font-data text-xs"
                />
              </div>
            </Field>

            <Field label="Subvenciones a incluir">
              <PillGroup
                label="Subvenciones a incluir"
                mode="multiple"
                options={['Base', 'SEP', 'PIE', 'Gratuidad', 'FICOM']}
                defaultSelected={['SEP', 'PIE']}
              />
            </Field>

            <Field label="Colegios" htmlFor="report-schools">
              <Select id="report-schools" defaultValue="todos">
                <option value="todos">Todos los colegios ({PORTAL_COLEGIOS.length})</option>
                {PORTAL_COLEGIOS.map((col) => (
                  <option key={col.rbd} value={col.rbd}>
                    {colegioLabel(col)}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Formato de exportación"
              hint="PDF incluye membrete Numerus y firma digital opcional"
            >
              <PillGroup
                label="Formato de exportación"
                mode="single"
                options={['PDF', 'Excel', 'CSV']}
                defaultSelected={['PDF']}
              />
            </Field>

            <Button variant="primary" className="mt-2 w-full justify-center">
              Generar reporte
            </Button>
          </form>
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            title="Vista previa"
            subtitle="Propuesta de voucher contable · RBD 25393 · Julio 2026"
          >
            <Card className="mt-4 bg-surface-sunk p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="font-display text-base font-semibold text-text-strong">
                    Numerus Verify
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-text-muted">
                    Propuesta de voucher contable
                  </p>
                </div>
                <p className="text-right font-data text-[12px] leading-relaxed text-text-muted">
                  N° PROPUESTA: {VOUCHER_PREVIEW.numero}
                  <br />
                  GENERADO: {VOUCHER_PREVIEW.generado}
                  <br />
                  ESTADO: <span className="text-state-warning">{VOUCHER_PREVIEW.estado}</span>
                </p>
              </div>

              <dl className="text-[13px]">
                {[
                  { label: 'Glosa', value: VOUCHER_PREVIEW.glosa },
                  { label: 'Fecha del asiento', value: VOUCHER_PREVIEW.fecha },
                  { label: 'Origen', value: VOUCHER_PREVIEW.origen },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex justify-between gap-6 border-b border-border py-2.5 last:border-b-0"
                  >
                    <dt className="shrink-0 text-text-muted">{row.label}</dt>
                    <dd className="text-right font-semibold text-text">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 overflow-hidden rounded-control border border-border">
                <Table caption="Líneas del asiento propuesto, con su cuenta contable y montos al debe y al haber.">
                  <thead>
                    <tr>
                      <Th>Cuenta</Th>
                      <Th numeric>Debe (UF)</Th>
                      <Th numeric>Haber (UF)</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {VOUCHER_PREVIEW.lines.map((line) => (
                      <Tr key={line.cuenta}>
                        <Td className="font-data text-[13px]">{line.cuenta}</Td>
                        <Td numeric className={line.debe === '—' ? 'text-text-muted' : undefined}>
                          {line.debe}
                        </Td>
                        <Td numeric className={line.haber === '—' ? 'text-text-muted' : undefined}>
                          {line.haber}
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <p className="mt-3 flex items-center justify-between gap-4 text-[13px]">
                <span className="font-bold text-text">Total cuadrado</span>
                <span className="flex items-center gap-1.5 font-data tabular-nums text-state-ok-ink">
                  {VOUCHER_PREVIEW.total}
                  <CheckIcon width="13" height="13" />
                </span>
              </p>
            </Card>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[linear-gradient(135deg,var(--color-brand),var(--color-brand-soft))]"
                >
                  <ArrowRightIcon width="14" height="14" className="text-white" />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-text-strong">Numerus Finanzas</p>
                  <p className="mt-px flex items-center gap-1.5 font-data text-[12px] text-state-ok-ink">
                    <CheckIcon width="10" height="10" />
                    Conectado
                  </p>
                </div>
              </div>
              <Button variant="primary">
                Enviar a contabilización
                <ArrowRightIcon width="15" height="15" />
              </Button>
            </div>
          </Panel>

          <Panel
            title="Reportes generados"
            subtitle="Últimas exportaciones — disponibles por 90 días"
          >
            <Table caption="Reportes generados recientemente, con su tipo, fecha y formato.">
              <thead>
                <tr>
                  <Th>Reporte</Th>
                  <Th>Tipo</Th>
                  <Th>Generado</Th>
                  <Th>Formato</Th>
                  <Th>Acción</Th>
                </tr>
              </thead>
              <tbody>
                {GENERATED_REPORTS.map((report) => (
                  <Tr key={report.nombre}>
                    <Td className="font-bold text-text-strong">{report.nombre}</Td>
                    <Td className="text-text-muted">{report.tipo}</Td>
                    <Td numeric className="text-left text-text-muted">
                      {report.generado}
                    </Td>
                    <Td>
                      <span
                        className="flex items-center gap-1.5 font-data text-[12px] font-semibold"
                        style={{ color: report.color }}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full"
                          style={{ background: report.color }}
                        />
                        {report.formato}
                      </span>
                    </Td>
                    <Td>
                      <Button aria-label={`Descargar ${report.nombre}`} className="px-3 py-1.5">
                        Descargar
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </Panel>

          <Panel
            title="Reportes programados"
            subtitle="Se generan y envían automáticamente por correo"
          >
            <ul className="mt-2">
              {SCHEDULED_REPORTS.map((schedule) => {
                const Icon = SCHEDULE_ICON[schedule.tone];
                return (
                  <li
                    key={schedule.nombre}
                    className="flex items-center justify-between gap-4 border-b border-border py-3.5 last:border-b-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-control ${SCHEDULE_TONE[schedule.tone]}`}
                      >
                        <Icon width="16" height="16" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-text-strong">
                          {schedule.nombre}
                        </p>
                        <p className="mt-0.5 font-data text-[12px] tracking-[0.06em] text-text-muted">
                          {schedule.frecuencia}
                        </p>
                      </div>
                    </div>
                    <Toggle label={`Activar ${schedule.nombre}`} defaultOn={schedule.on} />
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
