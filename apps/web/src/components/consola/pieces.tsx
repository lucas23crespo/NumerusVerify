import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

/**
 * The state tags used across the Consola.
 *
 * Keyed by the LABEL the badge shows, not by an abstract tone name. An earlier
 * version mapped each screen's vocabulary onto this table's keys — `ACTIVO`
 * became `VIGENTE`, `SUSPENDIDO` became `RECHAZADO` — which meant the cartera
 * table rendered the word "VIGENTE" on a client whose state is "ACTIVO". The
 * colour was right and the word was a lie. Add the vocabulary here instead.
 */
const NORM_STATE: Record<string, string> = {
  // Gobierno normativo
  VIGENTE: 'bg-state-ok-wash text-state-ok-ink',
  FUTURA: 'bg-brand-wash text-brand-ink',
  VENCIDA: 'bg-surface-hover text-text-faint',
  'EN REVISIÓN': 'bg-state-warning-wash text-state-warning-ink',
  'PEND. QA': 'bg-state-warning-wash text-state-warning-ink',
  APROBADA: 'bg-state-ok-wash text-state-ok-ink',
  APROBADO: 'bg-state-ok-wash text-state-ok-ink',
  DESARROLLO: 'bg-brand-wash text-brand-ink',
  'EN DESARROLLO': 'bg-brand-wash text-brand-ink',
  HISTÓRICA: 'bg-surface-hover text-text-faint',
  RECHAZADO: 'bg-state-error-wash text-state-error-ink',
  // Clientes y suscripciones
  ACTIVO: 'bg-state-ok-wash text-state-ok-ink',
  ACTIVA: 'bg-state-ok-wash text-state-ok-ink',
  'EN IMPLEMENTACIÓN': 'bg-state-warning-wash text-state-warning-ink',
  'EN IMPLEM.': 'bg-state-warning-wash text-state-warning-ink',
  'IMPLEM.': 'bg-state-warning-wash text-state-warning-ink',
  SUSPENDIDO: 'bg-state-error-wash text-state-error-ink',
  SUSPENDIDA: 'bg-state-error-wash text-state-error-ink',
  CANCELADA: 'bg-surface-hover text-text-faint',
  'COINCIDENCIA MENOR': 'bg-state-warning-wash text-state-warning-ink',
  // Audit states of a colegio (ficha de sostenedor).
  CONCILIADO: 'bg-state-ok-wash text-state-ok-ink',
  PENDIENTE: 'bg-brand-wash text-brand-ink',
  DISCREPANCIA: 'bg-state-error-wash text-state-error-ink',
  'SIN AUDITAR': 'bg-surface-hover text-text-faint',
};

export function NormBadge({ state }: { state: string }) {
  return (
    <span
      className={cn(
        'inline-block shrink-0 rounded-capsule px-2.5 py-1 font-data text-[11.5px] font-semibold tracking-[0.04em]',
        NORM_STATE[state] ?? 'bg-surface-hover text-text-muted',
      )}
    >
      {state}
    </span>
  );
}

const ROW_TONE = {
  ok: 'text-state-ok-ink',
  warning: 'text-state-warning-ink',
  error: 'text-state-error-ink',
  neutral: 'text-text-strong',
} as const;

/**
 * A label / value line where the value carries a state colour.
 *
 * The mockups append a coloured `●` to these. The dot is dropped here: the
 * value is already tinted, and a bare dot with no label is exactly the
 * colour-only state signal this app does not ship. The tone tints the number,
 * and the number itself ("239/239", "0", "3") carries the meaning.
 */
export function StatusRow({
  label,
  value,
  tone = 'neutral',
  href,
}: {
  label: string;
  value: string;
  tone?: keyof typeof ROW_TONE;
  href?: string;
}) {
  const body = (
    <>
      <span className="text-text-muted">{label}</span>
      <span className={cn('font-data text-[13px] font-semibold', ROW_TONE[tone])}>{value}</span>
    </>
  );

  if (!href) {
    return (
      <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-[14px] last:border-b-0">
        {body}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-[14px] transition-colors last:border-b-0 hover:text-text-strong"
    >
      {body}
    </Link>
  );
}

/** The "Ver detalle →" line at the foot of a compact panel. */
export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="mt-3 inline-flex items-center gap-1.5 font-data text-[12px] text-brand-ink transition-colors hover:text-text-strong"
    >
      {children}
      <ArrowRightIcon width="12" height="12" aria-hidden="true" />
    </Link>
  );
}

/**
 * The seven-stage calculation chain.
 *
 * An ordered list, not a row of divs: these are steps in a sequence and their
 * order is the whole meaning. A screen reader gets "1 of 7" for free, and the
 * arrows between them stay decorative rather than being read out as text.
 */
export function FlowChain({
  steps,
}: {
  steps: readonly { step: number; title: string; sub: string; color: string }[];
}) {
  return (
    <ol className="flex flex-wrap items-start gap-x-2 gap-y-4 overflow-x-auto py-2">
      {steps.map((step, index) => (
        <li key={step.title} className="flex min-w-0 items-start gap-2">
          <div className="min-w-[104px] px-1 text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-2 flex size-8 items-center justify-center rounded-capsule font-display text-[13px] font-bold text-white"
              style={{ background: step.color }}
            >
              {step.step}
            </span>
            <p className="text-[13px] font-semibold text-text-strong">{step.title}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-text-muted">{step.sub}</p>
          </div>
          {index < steps.length - 1 && (
            <span aria-hidden="true" className="pt-2 text-text-faint">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** A date chip + description row, for the vigencias calendar. */
export function VigencyItem({
  day,
  month,
  title,
  impact,
  state,
}: {
  day: string;
  month: string;
  title: string;
  impact: string;
  state: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
      <div className="w-9 shrink-0 text-center">
        <p className="font-display text-[18px] font-bold text-text-strong">{day}</p>
        <p className="font-data text-[9px] text-text-faint uppercase">{month}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-text-strong">{title}</p>
        <p className="mt-0.5 text-[12px] text-text-muted">{impact}</p>
      </div>
      <NormBadge state={state} />
    </div>
  );
}

/** A plain timestamped log line — the "Actividad reciente" feed. */
export function ActivityItem({ text, meta }: { text: string; meta: string }) {
  return (
    <div className="border-b border-border py-2.5 last:border-b-0">
      <p className="text-[13px] text-text">{text}</p>
      <p className="mt-1 font-data text-[12px] text-text-faint">{meta}</p>
    </div>
  );
}
