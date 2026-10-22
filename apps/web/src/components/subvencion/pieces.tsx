import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import type { KpiStripEntry } from '@/lib/subvenciones';
import { SUBVENCION_TABS } from '@/lib/subvenciones';

/**
 * The pill row that switches between subvenciones.
 *
 * The mockups render all eight as `<a>`, but five of them point back at Mi
 * Financiamiento because their screens do not exist yet. Here the five without
 * a destination render as `<span>`, visibly muted and not focusable: a control
 * that looks clickable and goes nowhere is what teaches people to stop trusting
 * the row. All ten now exist, so every pill is a real link and the dead-pill
 * branch this used to carry is gone.
 */
export function SubvencionTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Subvención" className="mb-5 flex flex-wrap gap-2">
      {SUBVENCION_TABS.map((tab) => {
        const active = tab.label === current;
        const base =
          'rounded-capsule border px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors';

        if (active) {
          return (
            <span
              key={tab.label}
              aria-current="page"
              className={cn(base, 'border-brand bg-brand-wash text-brand-ink')}
            >
              {tab.label}
            </span>
          );
        }

        return (
          <Link
            key={tab.label}
            href={tab.href}
            className={cn(
              base,
              'border-border text-text-muted hover:border-border-strong hover:text-text-strong',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

const KPI_TONE: Record<KpiStripEntry['tone'], { value: string; note: string }> = {
  neutral: { value: 'text-text-strong', note: 'text-text-muted' },
  brand: { value: 'text-text-strong', note: 'text-brand-ink' },
  ok: { value: 'text-state-ok-ink', note: 'text-state-ok-ink' },
  warning: { value: 'text-state-warning-ink', note: 'text-state-warning-ink' },
  error: { value: 'text-state-error-ink', note: 'text-state-error-ink' },
};

/**
 * The widest breakpoint gives each strip exactly as many columns as it has
 * cards, so a six-metric strip does not leave one card stranded on a second
 * row. Written out rather than interpolated because Tailwind scans for
 * complete class names — `xl:grid-cols-${n}` compiles to nothing.
 */
const STRIP_COLUMNS: Record<number, string> = {
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4',
  5: 'xl:grid-cols-5',
  6: 'xl:grid-cols-6',
};

/**
 * The metric row at the top of a screen.
 *
 * The accent is a dot beside the label, as in the approved home's indicator
 * strip. Coloured left rules were retired with the CEO review: the home drops
 * them everywhere, and a rule by itself is colour alone.
 */
export function KpiStrip({ entries }: { entries: readonly KpiStripEntry[] }) {
  return (
    <div
      className={cn(
        'mb-[18px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3',
        STRIP_COLUMNS[entries.length] ?? 'xl:grid-cols-5',
      )}
    >
      {entries.map((entry) => {
        const tone = KPI_TONE[entry.tone];
        return (
          <Card key={entry.label} lift className="px-[22px] py-5">
            <p className="flex items-center gap-2 text-[14px] text-text-muted">
              <i
                aria-hidden="true"
                className="inline-block size-[7px] shrink-0 rounded-full"
                style={{ background: entry.accent }}
              />
              {entry.label}
            </p>
            <p
              className={cn(
                'mt-2 font-display text-[28px] leading-tight font-medium tracking-[-1px] tabular-nums',
                tone.value,
              )}
            >
              {entry.value}
            </p>
            <p className={cn('mt-1.5 text-[13px]', tone.note)}>{entry.note}</p>
          </Card>
        );
      })}
    </div>
  );
}

/**
 * The callout under a table: the rule that explains the numbers above it.
 *
 * These are the most valuable strings on the page — "Preferentes is zero here
 * because these two schools are FICOM, and that is RN-009, not a bug" is the
 * difference between a client filing a claim and understanding their own
 * financing. They get a real border and a lead-in, not a grey footnote.
 */
export function RuleNote({
  tone,
  lead,
  children,
}: {
  tone: 'info' | 'warning';
  lead?: string | undefined;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        'mt-3 rounded-control border p-3 text-[13px] leading-relaxed',
        tone === 'warning'
          ? 'border-state-warning/40 bg-state-warning-wash text-text'
          : 'border-border bg-surface-sunk text-text-muted',
      )}
    >
      {lead && (
        <b
          className={cn(
            'font-semibold',
            tone === 'warning' ? 'text-state-warning-ink' : 'text-text',
          )}
        >
          {lead}{' '}
        </b>
      )}
      {children}
    </p>
  );
}

/*
 * Solid fills with white text. `warning` uses the critical orange too: the
 * moderate light orange cannot carry white text at a readable contrast, and
 * the cell's figure already says how large the gap is.
 */
const DIFF_TONE = {
  ok: 'border-transparent bg-[image:var(--fill-ok-soft)] text-white',
  warning: 'border-transparent bg-[image:var(--fill-alert-soft)] text-white',
  error: 'border-transparent bg-[image:var(--fill-alert-soft)] text-white',
} as const;

/**
 * The "ours / theirs / gap" triptych.
 *
 * Named for its shape rather than its first use, because it turned out to serve
 * two comparisons that are the same question: Verify against MINEDUC on the
 * subvención screens, and Asistencia Real against SIGE on Asistencia. `labels`
 * lets the second one say what it is actually comparing — the default reads
 * Verify / MINEDUC / Diferencia.
 */
export function CompareThree({
  verify,
  mineduc,
  diff,
  diffTone,
  labels = ['Verify', 'MINEDUC', 'Diferencia'],
}: {
  verify: string;
  mineduc: string;
  diff: string;
  diffTone: keyof typeof DIFF_TONE;
  labels?: readonly [string, string, string];
}) {
  const cells = [
    {
      label: labels[0],
      value: verify,
      className: 'border-transparent bg-[image:var(--fill-brand-soft)] text-white',
    },
    {
      label: labels[1],
      value: mineduc,
      className: 'border-border bg-surface-sunk text-text-strong',
    },
    { label: labels[2], value: diff, className: DIFF_TONE[diffTone] },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className={cn('rounded-[14px] border px-3 py-3.5 text-center', cell.className)}
        >
          <p className="text-[11.5px] font-semibold tracking-[1px] uppercase opacity-90">
            {cell.label}
          </p>
          <p className="mt-1 font-display text-[22px] font-semibold tracking-[-0.4px] tabular-nums">
            {cell.value}
          </p>
        </div>
      ))}
    </div>
  );
}

/** A label/value line in a right-column summary panel. */
export function DrawerRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'ok' | undefined;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-2 text-[13px] last:border-b-0">
      <span className="text-text-muted">{label}</span>
      <span
        className={cn('font-semibold', tone === 'ok' ? 'text-state-ok-ink' : 'text-text-strong')}
      >
        {value}
      </span>
    </div>
  );
}

const CELL_BADGE: Record<string, string> = {
  ok: 'bg-state-ok-wash text-state-ok-ink',
  ficom: 'bg-state-warning-wash text-state-warning-ink',
  // Pro-Retención marks beneficiaries whose asistencia has fallen below the
  // threshold that keeps them in the programme.
  error: 'bg-state-error-wash text-state-error-ink',
  off: 'bg-surface-hover text-text-faint',
};

/** The small régimen / elegibilidad tag inside a table cell. */
export function CellBadge({ badge, tone }: { badge: string; tone: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-micro px-2 py-0.5 font-data text-[11.5px] font-semibold tracking-[0.03em]',
        CELL_BADGE[tone] ?? CELL_BADGE['off'],
      )}
    >
      {badge}
    </span>
  );
}
