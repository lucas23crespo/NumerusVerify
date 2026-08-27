import type { Metadata } from 'next';
import { PageHeader } from '@/components/shell/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, Panel, PanelTag } from '@/components/ui/card';
import { CheckIcon, ErrorIcon, FileIcon, UploadIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { UPLOAD_FILES, UPLOAD_STEPS, UPLOAD_SUMMARY, VALIDATION_ROWS } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Carga de asistencia — Numerus Verify' };

const SUMMARY_TONE = {
  plain: 'text-text-strong',
  warning: 'text-state-warning',
  error: 'text-state-error-ink',
} as const;

export default function CargaAsistenciaPage() {
  const errorCount = VALIDATION_ROWS.filter((row) => row.tone === 'error').length;

  return (
    <>
      <PageHeader
        breadcrumb={['Subvenciones', 'Carga de asistencia']}
        title="Carga de asistencia"
        subtitle="Sube el archivo de asistencia mensual MINEDUC para iniciar la conciliación automática"
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            title="Subir archivo"
            subtitle="Formato oficial de asistencia diaria por RBD, periodo julio 2026"
            tag={<PanelTag>PERIODO: JUL 2026</PanelTag>}
          >
            <div className="mt-4 flex flex-col items-center gap-2 rounded-card border border-dashed border-border bg-surface-hover px-6 py-10 text-center">
              <span className="mb-1 flex size-12 items-center justify-center rounded-control border border-brand bg-brand-wash text-brand-ink">
                <UploadIcon width="24" height="24" />
              </span>
              <p className="font-display text-base font-semibold text-text-strong">
                Arrastra tu archivo aquí
              </p>
              <p className="text-xs text-text-muted">
                o selecciona desde tu computador — máximo 50MB
              </p>
              <Button variant="primary" className="mt-3">
                Seleccionar archivo
              </Button>
              <p className="mt-2 font-data text-[10px] uppercase tracking-[0.1em] text-text-faint">
                Formatos aceptados: .xlsx · .csv · .xml (SIGE)
              </p>
            </div>

            <ul className="mt-4">
              {UPLOAD_FILES.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center gap-3.5 border-t border-border py-3.5"
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-control ${
                      file.tone === 'ok'
                        ? 'bg-state-ok-wash text-state-ok'
                        : 'bg-state-pending-wash text-state-pending'
                    }`}
                  >
                    <FileIcon width="18" height="18" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-text-strong">
                      {file.name}
                    </p>
                    <p className="mt-0.5 font-data text-[10.5px] uppercase tracking-[0.06em] text-text-muted">
                      {file.meta}
                    </p>
                    {file.progress !== undefined && (
                      <div
                        role="progressbar"
                        aria-label={`Subida de ${file.name}`}
                        aria-valuenow={file.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-2 h-1 w-full overflow-hidden rounded-capsule bg-surface-hover"
                      >
                        <div
                          className="h-full rounded-capsule bg-[linear-gradient(90deg,var(--color-brand),var(--color-brand-soft))]"
                          style={{ width: `${file.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <Badge tone={file.tone}>{file.estado}</Badge>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Rule #1 of CLAUDE.md: strict blocking. The mockup shows one failing
              row and then a step list that carries on to "Cálculo de factores"
              as if nothing were wrong. A single data error must stop the run,
              and the screen has to say so. */}
          {errorCount > 0 && (
            <Card className="flex items-start gap-3.5 border-state-error/40 bg-state-error-wash px-6 py-5">
              <span className="mt-0.5 shrink-0 text-state-error-ink">
                <ErrorIcon width="20" height="20" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-state-error-ink">
                  No se puede iniciar el cálculo con errores pendientes
                </h2>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-text-muted">
                  {errorCount === 1
                    ? 'Hay 1 fila con error de validación.'
                    : `Hay ${errorCount} filas con error de validación.`}{' '}
                  Corrígela y vuelve a validar. El bloqueo es estricto: no existe una opción de
                  forzar la ejecución.
                </p>
              </div>
            </Card>
          )}

          <Panel
            title="Resultado de validación"
            subtitle="247 colegios procesados en Asistencia_Julio2026_RBD25393.xlsx"
            action={<Button>Ver todos →</Button>}
          >
            <Table caption="Resultado de la validación por establecimiento: días registrados, asistencia promedio y estado.">
              <thead>
                <tr>
                  <Th>RBD</Th>
                  <Th>Colegio</Th>
                  <Th numeric>Días registrados</Th>
                  <Th numeric>Asistencia prom.</Th>
                  <Th>Estado</Th>
                </tr>
              </thead>
              <tbody>
                {VALIDATION_ROWS.map((row) => (
                  <Tr key={row.rbd}>
                    <Td numeric className="text-left">
                      {row.rbd}
                    </Td>
                    <Td>{row.colegio}</Td>
                    <Td numeric>{row.dias}</Td>
                    <Td numeric>{row.asistencia}</Td>
                    <Td>
                      <Badge tone={row.tone}>{row.estado}</Badge>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="Resumen de carga" className="[&_h2]:text-[15px]">
            <ul className="mt-2">
              {UPLOAD_SUMMARY.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-border py-2.5 last:border-b-0"
                >
                  <span className="text-[13px] text-text-muted">{row.label}</span>
                  <span
                    className={`font-data text-[15px] font-semibold tabular-nums ${SUMMARY_TONE[row.tone]}`}
                  >
                    {row.value}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Proceso de carga" className="[&_h2]:text-[15px]">
            <ol className="mt-3 flex flex-col gap-3.5">
              {UPLOAD_STEPS.map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span
                    className={`mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full border ${
                      step.state === 'done'
                        ? 'border-state-ok/40 bg-state-ok-wash text-state-ok'
                        : step.state === 'current'
                          ? 'border-border bg-state-pending-wash'
                          : 'border-border bg-surface-hover'
                    }`}
                  >
                    {step.state === 'done' && <CheckIcon width="11" height="11" />}
                    {step.state === 'current' && (
                      <span className="size-2 animate-pulse rounded-full bg-state-pending" />
                    )}
                  </span>
                  <span
                    className={`text-[12.5px] leading-snug ${
                      step.state === 'pending' ? 'text-text-faint' : 'text-text'
                    }`}
                  >
                    {step.label}
                    <span className="sr-only">
                      {step.state === 'done'
                        ? ' — completado'
                        : step.state === 'current'
                          ? ' — en curso'
                          : ' — pendiente'}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
