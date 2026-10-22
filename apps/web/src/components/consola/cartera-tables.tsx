'use client';

import Link from 'next/link';
import { estadoConsola } from '@/components/home/consola-home';
import { Pill } from '@/components/home/home-cards';
import { ScopedTable } from '@/components/home/scoped-table';
import { useTenantScope } from '@/components/shell/tenant-context';
import { KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  attendancePermille,
  auditSummary,
  calculadoJulio,
  coincidencePermille,
  colegiosOf,
  formatPermille,
  formatUf,
  matriculaOf,
  SOSTENEDORES,
  sostenedorById,
  sumComponents,
  totalOf,
} from '@/lib/cartera';
import { SERIES } from '@/lib/demo-data';

/** Sostenedores of the role's cartera, each summed from its own colegios. */
export function SostenedoresScreen() {
  const { scope } = useTenantScope();
  const rows = scope.sostenedorId
    ? SOSTENEDORES.filter((s) => s.id === scope.sostenedorId)
    : SOSTENEDORES;
  const colegios = rows.flatMap((s) => colegiosOf(s.id));
  const summary = auditSummary(colegios);

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: String(rows.length),
            label: 'Sostenedores',
            note: 'En la selección',
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: String(colegios.length),
            label: 'Colegios',
            note: `${summary.auditados} auditados`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${formatUf(totalOf(sumComponents(colegios.map((c) => c.julio))))} UF`,
            label: 'Monto calculado',
            note: 'Julio 2026',
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: String(summary.discrepancias),
            label: 'Discrepancias abiertas',
            note: `${summary.criticas} críticas`,
            tone: summary.discrepancias ? 'error' : 'ok',
            accent: SERIES.error,
          },
        ]}
      />
      <Panel>
        <Table caption="Sostenedores con sus colegios, monto calculado de julio y discrepancias abiertas.">
          <thead>
            <tr>
              <Th>Sostenedor</Th>
              <Th numeric>Colegios</Th>
              <Th numeric>Matrícula</Th>
              <Th numeric>Monto julio · UF</Th>
              <Th numeric>Coincidencia</Th>
              <Th numeric>Discrepancias</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const own = colegiosOf(s.id);
              const sum = auditSummary(own);
              return (
                <Tr key={s.id}>
                  <Td>
                    <Link
                      href={`/consola/clientes/${s.id}`}
                      className="font-medium whitespace-nowrap text-text-strong hover:underline"
                    >
                      {s.nombre}
                    </Link>
                    <span className="block text-[12.5px] text-text-muted">RUT {s.rut}</span>
                  </Td>
                  <Td numeric>{own.length}</Td>
                  <Td numeric>{matriculaOf(own).toLocaleString('es-CL')}</Td>
                  <Td numeric className="font-semibold text-text-strong">
                    {formatUf(totalOf(sumComponents(own.map((c) => c.julio))))}
                  </Td>
                  <Td numeric>{formatPermille(coincidencePermille(own))}%</Td>
                  <Td
                    numeric
                    className={
                      sum.discrepancias ? 'font-semibold text-state-error-ink' : 'text-text-muted'
                    }
                  >
                    {sum.discrepancias || '—'}
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}

/** Every colegio of the selection, with both attendance sources in separate columns. */
export function ColegiosScreen() {
  const { scope } = useTenantScope();
  const pool = colegiosOf(scope.sostenedorId);
  const summary = auditSummary(pool);

  return (
    <>
      <KpiStrip
        entries={[
          {
            value: String(pool.length),
            label: 'Colegios',
            note: scope.sostenedorId ? 'Del sostenedor' : 'Toda mi cartera',
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${formatPermille(attendancePermille(pool, 'real'))}%`,
            label: 'Asistencia Real',
            note: `SIGE ${formatPermille(attendancePermille(pool, 'sige'))}%`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: `${summary.auditados} / ${summary.total}`,
            label: 'Auditados',
            note: `${summary.total - summary.auditados} pendientes`,
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: String(summary.discrepancias),
            label: 'Discrepancias abiertas',
            note: `${summary.criticas} críticas`,
            tone: summary.discrepancias ? 'error' : 'ok',
            accent: SERIES.error,
          },
        ]}
      />
      <ScopedTable
        title="Colegios"
        rows={pool}
        empty="Sin colegios en esta selección."
        columns={[
          ...(scope.sostenedorId
            ? []
            : [
                {
                  header: 'Sostenedor',
                  cell: (col: (typeof pool)[number]) => (
                    <span className="block max-w-[170px] truncate text-[14px] text-text-muted">
                      {sostenedorById(col.sostenedorId)?.nombre}
                    </span>
                  ),
                },
              ]),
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
          { header: 'Monto · UF', numeric: true, cell: (col) => formatUf(calculadoJulio(col)) },
          {
            header: 'Estado',
            cell: (col) => {
              const e = estadoConsola(col);
              return (
                <Pill tone={e.tone}>
                  {e.icon}
                  {e.label}
                </Pill>
              );
            },
          },
        ]}
        footer={
          <>
            <span>{pool.length} colegios · selecciona una fila para filtrar</span>
            <span>Julio 2026</span>
          </>
        }
      />
    </>
  );
}
