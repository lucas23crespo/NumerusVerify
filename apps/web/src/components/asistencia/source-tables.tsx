'use client';

import { useId, useState } from 'react';
import { DrawerRow } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { TextInput } from '@/components/ui/form';
import { WarningIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import {
  ATTENDANCE_ROWS,
  ATTENDANCE_SELECTED,
  ATTENDANCE_TOTAL_ROWS,
  type AttendanceSource,
} from '@/lib/asistencia';
import { cn } from '@/lib/cn';

const SOURCE_CHIP: Record<AttendanceSource | 'SIGE', string> = {
  ELEV: 'bg-brand-wash text-brand-ink',
  EXCEL: 'bg-state-ok-wash text-state-ok-ink',
  MANUAL: 'bg-state-warning-wash text-state-warning-ink',
  API: 'bg-state-pending-wash text-state-pending-ink',
  SIGE: 'bg-surface-hover text-text-muted',
};

function SourceChip({ source }: { source: AttendanceSource | 'SIGE' }) {
  return (
    <span
      className={cn(
        'inline-block rounded-micro px-2 py-0.5 font-mono text-[9.5px] font-semibold',
        SOURCE_CHIP[source],
      )}
    >
      {source}
    </span>
  );
}

function StateChip({ state }: { state: 'VALIDADO' | 'INCOMPLETO' }) {
  return (
    <span
      className={cn(
        'inline-block rounded-micro px-2 py-0.5 font-mono text-[9.5px] font-semibold',
        state === 'VALIDADO'
          ? 'bg-state-ok-wash text-state-ok-ink'
          : 'bg-state-warning-wash text-state-warning-ink',
      )}
    >
      {state}
    </span>
  );
}

/**
 * The Real / SIGE source switch and the two tables under it.
 *
 * A radio group rather than two `div`s with an `.active` class, as the mockup
 * has them: these are mutually exclusive views of the same roster, which is
 * what a radio group says natively and what arrow-key navigation comes free
 * with. The panel below is swapped in React rather than toggled with
 * `style.display`, so the hidden table is not in the accessibility tree at all.
 *
 * A client component because of that switch; everything above it on the page
 * stays a server component.
 */
export function AttendanceSourceTables() {
  const name = useId();
  const [source, setSource] = useState<'real' | 'sige'>('real');

  return (
    <>
      <fieldset className="mb-4 flex gap-1 border-b border-border">
        <legend className="sr-only">Fuente de asistencia</legend>
        {(
          [
            ['real', 'Asistencia Real'],
            ['sige', 'Asistencia SIGE'],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={cn(
              '-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors',
              source === value
                ? 'border-b-brand text-text-strong'
                : 'border-b-transparent text-text-muted hover:text-text',
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={source === value}
              onChange={() => setSource(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>

      {source === 'real' ? <RealPanel /> : <SigePanel />}
    </>
  );
}

function RealPanel() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
      <Panel className="min-w-0 border-t-2 border-t-[var(--color-series-1)]">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <TextInput
            type="search"
            aria-label="Buscar colegio o curso"
            placeholder="Buscar colegio o curso…"
            className="max-w-[240px]"
          />
        </div>

        <Table caption="Asistencia real por curso, con su fuente y estado de validación.">
          <thead>
            <tr>
              <Th>Colegio</Th>
              <Th>Curso</Th>
              <Th>Nivel</Th>
              <Th numeric>Matrícula</Th>
              <Th numeric>Días trab.</Th>
              <Th numeric>Asist. total</Th>
              <Th numeric>%</Th>
              <Th>Fuente</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {ATTENDANCE_ROWS.map((row) => (
              <Tr key={`${row.colegio}-${row.curso}`}>
                <Td className="font-semibold whitespace-nowrap text-text-strong">{row.colegio}</Td>
                <Td className="whitespace-nowrap">{row.curso}</Td>
                <Td>{row.nivel}</Td>
                <Td numeric>{row.matricula}</Td>
                <Td numeric>{row.dias}</Td>
                <Td numeric>{row.real.total}</Td>
                <Td
                  numeric
                  className={
                    row.pendiente ? 'text-state-warning-ink' : 'font-semibold text-brand-ink'
                  }
                >
                  {row.real.pct}
                </Td>
                <Td>
                  <SourceChip source={row.real.fuente} />
                </Td>
                <Td>
                  <StateChip state={row.real.estado} />
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>

        <p className="mt-4 border-t border-border pt-3 font-mono text-[11px] text-text-faint uppercase">
          Mostrando {ATTENDANCE_ROWS.length} de {ATTENDANCE_TOTAL_ROWS} registros
        </p>

        {/* The consequence of the incomplete rows above, stated where it lands
            rather than left for the user to work out. */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-control border border-state-warning/40 bg-state-warning-wash p-3.5">
          <p className="flex items-center gap-2.5 text-[12.5px] text-text">
            <WarningIcon
              width="16"
              height="16"
              aria-hidden="true"
              className="shrink-0 text-state-warning-ink"
            />
            2 colegios con datos incompletos — no se puede cerrar el período de Agosto hasta validar
            Colegio Santa María.
          </p>
        </div>
      </Panel>

      <Panel
        title={`${ATTENDANCE_SELECTED.colegio} — ${ATTENDANCE_SELECTED.curso}`}
        className="border-t-2 border-t-[var(--color-series-1)] xl:sticky xl:top-24"
        tag={<SourceChip source={ATTENDANCE_SELECTED.fuente} />}
      >
        <p className="mb-3 font-mono text-[10.5px] text-text-faint">
          {ATTENDANCE_SELECTED.periodo}
        </p>

        <DrawerRow label="Matrícula" value={ATTENDANCE_SELECTED.matricula} />
        <DrawerRow label="Días trabajados" value={ATTENDANCE_SELECTED.dias} />
        <DrawerRow label="Asistencia acumulada" value={ATTENDANCE_SELECTED.acumulada} />

        {/* The percentage is derived, never typed. Saying so on the surface is
            the point of the panel: it is the number the whole financing rests
            on, and a field that looks editable invites someone to "fix" it. */}
        <div className="my-4 rounded-control bg-brand-wash p-3 text-center">
          <p className="font-mono text-[9px] tracking-[0.06em] text-brand-ink uppercase">
            % calculado por Verify
          </p>
          <p className="mt-1 font-display text-[24px] font-semibold tabular-nums text-brand-ink">
            {ATTENDANCE_SELECTED.pct}
          </p>
          <p className="mt-1 text-[10px] text-text-muted">{ATTENDANCE_SELECTED.formula}</p>
        </div>

        <p className="mb-2 font-mono text-[10px] tracking-[0.06em] text-text-faint uppercase">
          Historial de cambios
        </p>
        {ATTENDANCE_SELECTED.historial.map((entry) => (
          <div key={entry.strong} className="border-b border-border py-2.5 last:border-b-0">
            <p className="text-[11.5px] text-text">
              <b className="font-semibold text-text-strong">{entry.strong}</b>
              {entry.rest}
            </p>
            <p className="mt-1 font-mono text-[9.5px] text-text-faint">{entry.meta}</p>
          </div>
        ))}

        <p className="mt-4 rounded-control border border-state-warning/40 bg-state-warning-wash p-3 text-[11px] leading-relaxed text-text">
          Este cambio afecta cálculos posteriores. Se recalculará el promedio de asistencia y los
          cálculos de financiamiento asociados.
        </p>
      </Panel>
    </div>
  );
}

function SigePanel() {
  return (
    <Panel className="border-t-2 border-t-[var(--color-series-5)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TextInput
          type="search"
          aria-label="Buscar colegio o curso"
          placeholder="Buscar colegio o curso…"
          className="max-w-[240px]"
        />
        <p className="font-mono text-[10.5px] text-text-muted">
          Fuente única: SIGE (MINEDUC) — sin edición manual
        </p>
      </div>

      <Table caption="Asistencia informada por SIGE, comparada contra la asistencia real.">
        <thead>
          <tr>
            <Th>Colegio</Th>
            <Th>Curso</Th>
            <Th>Nivel</Th>
            <Th numeric>Matrícula</Th>
            <Th numeric>Días trab.</Th>
            <Th numeric>Asist. total</Th>
            <Th numeric>% SIGE</Th>
            <Th numeric>% Real</Th>
            <Th numeric>Dif.</Th>
          </tr>
        </thead>
        <tbody>
          {ATTENDANCE_ROWS.map((row) => (
            <Tr key={`${row.colegio}-${row.curso}`}>
              <Td className="font-semibold whitespace-nowrap text-text-strong">{row.colegio}</Td>
              <Td className="whitespace-nowrap">{row.curso}</Td>
              <Td>{row.nivel}</Td>
              <Td numeric>{row.matricula}</Td>
              <Td numeric>{row.dias}</Td>
              <Td numeric>{row.sige.total}</Td>
              <Td numeric className={row.pendiente ? 'text-state-warning-ink' : undefined}>
                {row.sige.pct}
              </Td>
              <Td numeric className={row.pendiente ? undefined : 'text-brand-ink'}>
                {row.real.pct}
              </Td>
              <Td numeric className={row.pendiente ? undefined : 'text-state-warning-ink'}>
                {row.sige.diff}
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>

      <p className="mt-4 rounded-control border border-border bg-surface-sunk p-3 text-[11.5px] leading-relaxed text-text-muted">
        SIGE se sincroniza automáticamente desde MINEDUC — no admite carga manual ni edición. Las
        diferencias con Asistencia Real se explican principalmente por rezago de actualización o
        registros aún no reflejados en SIGE.
      </p>
    </Panel>
  );
}
