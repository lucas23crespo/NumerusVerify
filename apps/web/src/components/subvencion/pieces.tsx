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
 * the row. `title` says why, so the affordance is explained rather than just
 * withheld.
 */
export function SubvencionTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Subvención" className="mb-5 flex flex-wrap gap-2">
      {SUBVENCION_TABS.map((tab) => {
        const active = tab.label === current;
        const base =
          'rounded-capsule border px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors';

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

        if (!tab.href) {
          return (
            <span
              key={tab.label}
              title="Pantalla no diseñada todavía"
              className={cn(base, 'cursor-not-allowed border-border text-text-faint')}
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
 * The accent is carried by a 3px rule on the left edge rather than the icon
 * plate the mockups use. The plates were decorative — every one of them held
 * the same generic glyph — so they cost 40px of width per card and said
 * nothing. The rule keeps the colour coding and gives the numbers the room.
 */
export function KpiStrip({ entries }: { entries: readonly KpiStripEntry[] }) {
  return (
    <div
      className={cn(
        'mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3',
        STRIP_COLUMNS[entries.length] ?? 'xl:grid-cols-5',
      )}
    >
      {entries.map((entry) => {
        const tone = KPI_TONE[entry.tone];
        return (
          <Card key={entry.label} lift className="relative overflow-hidden py-4 pr-4 pl-5">
            <span
              aria-hidden="true"
              className="absolute inset-y-3 left-0 w-[3px] rounded-r-full"
              style={{ background: entry.accent }}
            />
            <p
              className={cn(
                'font-display text-[22px] leading-tight font-semibold tracking-[-0.02em] tabular-nums',
                tone.value,
              )}
            >
              {entry.value}
            </p>
            <p className="mt-1 text-[12px] text-text-muted">{entry.label}</p>
            <p className={cn('mt-1 font-mono text-[10px]', tone.note)}>{entry.note}</p>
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
        'mt-3 rounded-control border p-3 text-[11.5px] leading-relaxed',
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

const DIFF_TONE = {
  ok: 'border-state-ok/40 bg-state-ok-wash text-state-ok-ink',
  warning: 'border-state-warning/40 bg-state-warning-wash text-state-warning-ink',
  error: 'border-state-error/40 bg-state-error-wash text-state-error-ink',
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
    { label: labels[0], value: verify, className: 'border-brand bg-brand-wash text-brand-ink' },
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
          className={cn('rounded-control border p-3 text-center', cell.className)}
        >
          <p className="font-mono text-[9px] tracking-[0.06em] uppercase opacity-80">
            {cell.label}
          </p>
          <p className="mt-1.5 font-display text-[18px] font-semibold tabular-nums">{cell.value}</p>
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
    <div className="flex items-center justify-between gap-4 border-b border-border py-2 text-[12px] last:border-b-0">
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
  off: 'bg-surface-hover text-text-faint',
};

/** The small régimen / elegibilidad tag inside a table cell. */
export function CellBadge({ badge, tone }: { badge: string; tone: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-micro px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.03em]',
        CELL_BADGE[tone] ?? CELL_BADGE['off'],
      )}
    >
      {badge}
    </span>
  );
}
