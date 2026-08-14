import type { Metadata } from 'next';
import { AttendanceSourceTables } from '@/components/asistencia/source-tables';
import { PageHeader } from '@/components/shell/page-header';
import { CompareThree, KpiStrip } from '@/components/subvencion/pieces';
import { Panel } from '@/components/ui/card';
import { ATTENDANCE_COMPARE, ATTENDANCE_KPIS } from '@/lib/asistencia';

export const metadata: Metadata = { title: 'Asistencia — Numerus Verify' };

/**
 * Asistencia — the dato every financing figure in the product rests on.
 *
 * Distinct from `/carga-asistencia`, which is the narrower upload flow. This is
 * the manager: what the current period holds, how the real reading compares
 * against SIGE, and which rows are still blocking the period from closing.
 *
 * The mockup draws three tabs across the top — Resumen, Datos de asistencia,
 * Configuración — but only Resumen has any content behind it, and its own JS
 * only toggles a class. Rather than build two tabs that silently show the same
 * screen, the two undesigned ones are rendered disabled and say so on hover.
 */
export default function AsistenciaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal cliente', 'Asistencia']}
        title="Asistencia"
        subtitle="Administra el dato de asistencia — base de todos los cálculos de financiamiento."
        action={
          <span className="rounded-capsule bg-state-warning-wash px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-state-warning-ink uppercase">
            Período incompleto
          </span>
        }
      />

      <nav aria-label="Vista" className="mb-5 flex gap-1 border-b border-border">
        <span
          aria-current="page"
          className="-mb-px border-b-2 border-b-brand px-4 py-2.5 text-[13px] font-semibold text-text-strong"
        >
          Resumen
        </span>
        {['Datos de asistencia', 'Configuración'].map((label) => (
          <span
            key={label}
            title="Pantalla no diseñada todavía"
            className="-mb-px cursor-not-allowed border-b-2 border-b-transparent px-4 py-2.5 text-[13px] font-semibold text-text-faint"
          >
            {label}
          </span>
        ))}
      </nav>

      <KpiStrip entries={ATTENDANCE_KPIS} />

      <Panel
        title="Asistencia Real vs. SIGE"
        subtitle="Verify calcula con Asistencia Real y compara contra SIGE para detectar diferencias."
        className="mb-4 border-t-2 border-t-[var(--color-series-5)]"
      >
        <CompareThree
          verify={ATTENDANCE_COMPARE.real}
          mineduc={ATTENDANCE_COMPARE.sige}
          diff={ATTENDANCE_COMPARE.diff}
          diffTone="warning"
          labels={['Asistencia Real (usada por Verify)', 'Asistencia SIGE', 'Diferencia']}
        />
      </Panel>

      <AttendanceSourceTables />
    </>
  );
}
