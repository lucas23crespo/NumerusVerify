import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  ChainIcon,
  ClockIcon,
  ErrorIcon,
  ShieldIcon,
} from '../ui/icons';

/*
 * The cards of the approved home, as components both Homes share. Each one
 * receives already-derived figures; none of them adds anything up, so a card
 * can never disagree with the table or the hero beside it.
 */

// --- heading ----------------------------------------------------------------

export function HomeHeading({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mt-[30px] mb-6 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="mb-2 text-[13px] font-semibold tracking-[1.6px] text-brand-ink uppercase">
          {eyebrow}
        </p>
        <h1 className="text-[34px] leading-tight font-medium tracking-[-1.15px] text-text-strong max-md:text-[30px]">
          {title}
        </h1>
        <p className="mt-[7px] text-[15px] text-text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

// --- requieren tu atención ----------------------------------------------------

export type AttentionSegment = {
  readonly label: string;
  readonly count: number;
  /** `crit` is the critical orange, `mod` the light orange, `info` brand blue. */
  readonly tone: 'crit' | 'mod' | 'info';
};

const SEGMENT: Record<AttentionSegment['tone'], { bar: string; icon: ReactNode }> = {
  crit: {
    bar: 'bg-state-error',
    icon: <ErrorIcon width="15" height="15" aria-hidden="true" className="text-state-error" />,
  },
  mod: {
    bar: 'bg-state-warning',
    icon: (
      <ClockIcon width="15" height="15" aria-hidden="true" className="text-state-warning-ink" />
    ),
  },
  info: {
    bar: 'bg-brand-soft',
    icon: <ClockIcon width="15" height="15" aria-hidden="true" className="text-brand-ink" />,
  },
};

/**
 * "Requieren tu atención": the main action of the screen.
 *
 * Count, amount under evaluation, a severity track, the largest case with a
 * link to its calculation chain, and a line saying this is a classification —
 * never a verdict (CLAUDE.md rule #6). The orange stripe that used to run down
 * the left edge is gone, as the CEO asked; the card still announces itself with
 * icon + text + colour.
 */
export function AttentionCard({
  reviewHref,
  count,
  countLabel,
  countNote,
  amountLabel,
  amount,
  amountTitle,
  segments,
  topCase,
  note,
}: {
  reviewHref: string;
  count: number;
  countLabel: string;
  countNote: string;
  amountLabel: string;
  amount: string;
  amountTitle?: string;
  segments: readonly AttentionSegment[];
  topCase: {
    eyebrow: string;
    title: string;
    tag: string;
    amount: string;
    href: string;
    ariaLabel: string;
  } | null;
  note: string;
}) {
  const total = segments.reduce((acc, s) => acc + s.count, 0);

  return (
    <article
      aria-labelledby="attention-title"
      className="relative min-w-0 overflow-hidden rounded-[24px] border border-attention-line bg-[linear-gradient(155deg,var(--color-state-error-wash)_0%,var(--color-surface)_75%)] px-5 pt-4 pb-3.5 shadow-[0_10px_28px_#dd742614]"
    >
      <div className="flex items-center justify-between gap-2.5">
        <span className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[1.4px] text-state-error-ink uppercase">
          <span
            aria-hidden="true"
            className="relative grid size-[30px] place-items-center rounded-[10px] bg-state-error text-white shadow-[0_4px_12px_#dd742640] after:absolute after:-inset-1 after:animate-[attention-pulse_2.4s_ease-out_infinite] after:rounded-[13px] after:border-2 after:border-state-error after:opacity-0 after:content-['']"
          >
            <AlertTriangleIcon width="16" height="16" strokeWidth={2} />
          </span>
          <span id="attention-title">Requieren tu atención</span>
        </span>
        <Link
          href={reviewHref}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium whitespace-nowrap text-brand-ink hover:underline"
        >
          Revisar <ArrowUpRightIcon width="14" height="14" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3.5 max-[420px]:flex-col max-[420px]:items-start">
        <div className="flex items-end gap-2.5">
          <strong className="font-data text-[40px] leading-none font-medium tracking-[-1.8px] text-text-strong">
            {count}
          </strong>
          <p className="pb-[3px] text-[15px] leading-snug text-text">
            {countLabel}
            <small className="mt-0.5 block text-[13px] text-text-muted">{countNote}</small>
          </p>
        </div>
        <div className="text-right max-[420px]:text-left" title={amountTitle}>
          <span className="block text-[13px] text-text-muted">{amountLabel}</span>
          <strong className="font-data text-[22px] font-medium tracking-[-0.6px] text-text-strong">
            {amount}
            <small className="ml-0.5 text-[14px] font-normal tracking-normal text-text-muted">
              UF
            </small>
          </strong>
        </div>
      </div>

      {total > 0 ? (
        <div
          role="img"
          aria-label={segments.map((s) => `${s.count} ${s.label}`).join(', ')}
          className="mt-3 flex h-2 gap-1 overflow-hidden rounded-[5px]"
        >
          {segments
            .filter((s) => s.count > 0)
            .map((s) => (
              <span
                key={s.label}
                className={cn('rounded-[3px]', SEGMENT[s.tone].bar)}
                style={{ flex: s.count }}
              />
            ))}
        </div>
      ) : (
        <div className="mt-3 h-2 rounded-[5px] bg-surface-hover" />
      )}

      <div className="mt-2 flex flex-wrap gap-4 text-[14px]">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5 text-text-muted">
            {SEGMENT[s.tone].icon}
            <b className="font-semibold text-text">{s.count}</b> {s.label}
          </span>
        ))}
      </div>

      {topCase ? (
        <Link
          href={topCase.href}
          aria-label={topCase.ariaLabel}
          className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border bg-surface px-3 py-[9px] transition-colors hover:border-state-error"
        >
          <span className="min-w-0">
            <small className="block text-[12px] tracking-[0.4px] text-text-muted uppercase">
              {topCase.eyebrow}
            </small>
            <strong className="block truncate text-[15px] font-medium text-text-strong">
              {topCase.title}
              <span className="ml-1 rounded-[6px] bg-surface-hover px-[7px] py-px text-[12px] font-semibold">
                {topCase.tag}
              </span>
            </strong>
          </span>
          <span className="text-right">
            <b className="block font-data text-[16px] font-semibold text-text-strong">
              {topCase.amount}
            </b>
            <span className="inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap text-brand-ink">
              <ChainIcon width="13" height="13" aria-hidden="true" />
              Cadena de cálculo
            </span>
          </span>
        </Link>
      ) : (
        <p className="mt-2.5 rounded-[14px] border border-border bg-surface px-3 py-2.5 text-[14px] text-text-muted">
          Sin diferencias fuera de tolerancia en esta selección.
        </p>
      )}

      <p className="mt-[9px] flex items-start gap-[7px] text-[12px] leading-snug text-text-muted">
        <ShieldIcon width="14" height="14" aria-hidden="true" className="mt-px shrink-0" />
        {note}
      </p>
    </article>
  );
}

// --- gauge on the ink panel -----------------------------------------------------

/**
 * The semicircle gauge on the dark panel. Dark in both themes, like the rail:
 * it is a graphic, and its text uses the `on-ink` tokens, never page text.
 */
export function GaugePanel({
  title,
  icon,
  permille,
  caption,
  ariaLabel,
  footer,
  link,
}: {
  title: string;
  icon: ReactNode;
  /** 0–1000. */
  permille: number;
  caption: string;
  ariaLabel: string;
  footer: ReactNode;
  link?: { href: string; label: string };
}) {
  const p = Math.max(0, Math.min(1000, permille)) / 1000;
  const r = 110;
  const cx = 140;
  const cy = 130;
  const angle = Math.PI * (1 - p);
  const ex = cx + r * Math.cos(angle);
  const ey = cy - r * Math.sin(angle);

  return (
    <article className="flex min-w-0 flex-1 flex-col rounded-[24px] border border-[#ffffff1a] bg-ink-panel bg-[image:radial-gradient(ellipse_at_100%_100%,#22366a,transparent_70%)] p-[22px] text-on-ink">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium tracking-[-0.2px]">{title}</h2>
        <span className="text-[#8ea6cf]">{icon}</span>
      </div>
      <div className="relative mx-auto mt-1 w-full max-w-[200px]">
        <svg viewBox="0 0 280 145" role="img" aria-label={ariaLabel} className="w-full">
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#ffffff1f"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {p > 0 && (
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${ex} ${ey}`}
              fill="none"
              stroke="url(#gauge-fill)"
              strokeWidth="18"
              strokeLinecap="round"
            />
          )}
          <defs>
            <linearGradient id="gauge-fill" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#5b8dff" />
              <stop offset="100%" stopColor="#a493ff" />
            </linearGradient>
          </defs>
        </svg>
        <p className="absolute bottom-0 w-full text-center font-data text-[30px] leading-[1.1] font-medium tracking-[-1.15px]">
          {Math.floor(permille / 10)},{permille % 10}
          <span className="text-[20px] font-normal">%</span>
          <small className="mt-1 block font-ui text-[13px] font-normal tracking-normal text-on-ink-muted">
            {caption}
          </small>
        </p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#ffffff1a] pt-3 text-[14px] text-on-ink-muted [&_strong]:font-medium [&_strong]:text-white">
        <span>{footer}</span>
        {link && (
          <Link href={link.href} className="whitespace-nowrap text-[#a9c4ff] hover:underline">
            {link.label} ↗
          </Link>
        )}
      </div>
    </article>
  );
}

// --- franja de indicadores ------------------------------------------------------

export type StripCell = {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: ReactNode;
  readonly badge?: string;
  readonly note?: string;
  /** 0–1000, draws the thin progress bar instead of a note. */
  readonly progress?: number;
};

export function SummaryStrip({ cells, label }: { cells: readonly StripCell[]; label: string }) {
  return (
    <section
      aria-label={label}
      className="mb-[18px] grid grid-cols-3 rounded-[20px] border border-border bg-surface px-1.5 py-5 shadow-raise max-md:grid-cols-1 max-md:px-[18px] max-md:py-1"
    >
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="min-w-0 border-r border-border px-[22px] last:border-0 max-lg:px-3.5 max-md:border-r-0 max-md:border-b max-md:px-0 max-md:py-4"
        >
          <span className="flex items-center gap-2 text-[14px] text-text-muted [&_svg]:text-brand-ink">
            {cell.icon}
            {cell.label}
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <strong className="font-data text-[31px] font-medium tracking-[-1.2px] text-text-strong max-lg:text-[27px] [&_small]:text-[17px] [&_small]:font-normal [&_small]:tracking-[-0.2px] [&_small]:text-text-muted">
              {cell.value}
            </strong>
            {cell.badge && <Pill>{cell.badge}</Pill>}
          </div>
          {cell.progress !== undefined ? (
            <div
              role="progressbar"
              aria-label={cell.label}
              aria-valuenow={cell.progress / 10}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2.5 h-[5px] overflow-hidden rounded-[5px] bg-surface-hover"
            >
              <span
                className="block h-full rounded-[5px] bg-brand"
                style={{ width: `${cell.progress / 10}%` }}
              />
            </div>
          ) : (
            cell.note && <p className="mt-1.5 text-[13px] text-text-muted">{cell.note}</p>
          )}
        </div>
      ))}
    </section>
  );
}

/** The soft blue pill of the approved home. */
export function Pill({
  children,
  tone = 'brand',
}: {
  children: ReactNode;
  tone?: 'brand' | 'crit' | 'mod' | 'ok';
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[20px] px-[9px] py-1 text-[13px] font-medium whitespace-nowrap',
        tone === 'brand' && 'bg-brand-wash text-brand-ink',
        tone === 'crit' && 'bg-state-error-wash text-state-error-ink',
        tone === 'mod' && 'bg-state-warning-wash text-state-warning-ink',
        tone === 'ok' && 'bg-state-ok-wash text-state-ok-ink',
      )}
    >
      {children}
    </span>
  );
}

// --- cards ------------------------------------------------------------------

/** The plain white card of the approved home: 24px radius, hairline, soft shadow. */
export function HomeCard({
  title,
  aside,
  className,
  children,
}: {
  title: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={cn(
        'min-w-0 rounded-[24px] border border-border bg-surface p-[22px] shadow-raise',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium tracking-[-0.2px] text-text-strong">{title}</h2>
        {aside && <span className="text-[13px] text-text-muted">{aside}</span>}
      </div>
      {children}
    </article>
  );
}

export type SplitPart = {
  readonly label: string;
  readonly count: number;
  readonly color: string;
};

/**
 * "Estado de auditorías": a legend with share and count, and a segmented
 * track. The shares are of `total`, which is the sum of `parts` — never a
 * separate figure.
 */
export function StatusSplit({
  title,
  parts,
  foot,
  link,
}: {
  title: string;
  parts: readonly SplitPart[];
  foot: string;
  link?: { href: string; label: string };
}) {
  const total = parts.reduce((acc, p) => acc + p.count, 0);
  const share = (n: number) => (total ? Math.round((n * 1000) / total) : 0);

  return (
    <article className="min-w-0 rounded-[24px] border border-breakdown-line bg-breakdown p-[22px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium tracking-[-0.2px] text-text-strong">{title}</h2>
        <span className="text-[12px] font-semibold tracking-[1.4px] text-text-muted uppercase">
          {total} registros
        </span>
      </div>
      <div
        className="my-5 grid gap-3.5"
        style={{ gridTemplateColumns: `repeat(${Math.min(parts.length, 4)}, minmax(0, 1fr))` }}
      >
        {parts.map((p) => {
          const s = share(p.count);
          return (
            <div key={p.label} className="relative min-w-0 pl-3.5">
              <i
                aria-hidden="true"
                className="absolute top-[7px] left-0 size-[7px] rounded-full"
                style={{ background: p.color }}
              />
              <strong className="block font-data text-[24px] leading-tight font-medium tracking-[-0.9px] text-text-strong">
                {Math.floor(s / 10)},{s % 10}
                <span className="ml-px text-[15px] font-normal">%</span>
              </strong>
              <small className="mt-[3px] block text-[13px] text-text-muted">
                {p.label} · {p.count}
              </small>
            </div>
          );
        })}
      </div>
      <div
        role="img"
        aria-label={parts.map((p) => `${p.label}: ${p.count}`).join(', ')}
        className="flex h-[18px] gap-1 overflow-hidden rounded-[6px]"
      >
        {parts
          .filter((p) => p.count > 0)
          .map((p) => (
            <span
              key={p.label}
              className="min-w-3 rounded-[3px]"
              style={{ flex: p.count, background: p.color }}
            />
          ))}
      </div>
      <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3 border-t border-breakdown-line pt-3.5">
        <span className="text-[13px] text-text-muted">{foot}</span>
        {link && (
          <Link
            href={link.href}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium whitespace-nowrap text-brand-ink hover:underline"
          >
            {link.label} <ArrowUpRightIcon width="14" height="14" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

export type ActivityRow = {
  readonly tone: 'crit' | 'brand' | 'violet' | 'ok';
  readonly strong: string;
  readonly rest?: string;
  readonly detail: string;
};

const DOT: Record<ActivityRow['tone'], string> = {
  crit: 'bg-state-error',
  brand: 'bg-brand',
  violet: 'bg-[#8e76ea]',
  ok: 'bg-state-ok',
};

export function ActivityCard({
  title,
  aside,
  rows,
}: {
  title: string;
  aside: string;
  rows: readonly ActivityRow[];
}) {
  return (
    <HomeCard title={title} aside={aside}>
      {rows.length === 0 ? (
        <p className="mt-4 text-[14px] text-text-muted">Sin novedades en esta selección.</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li
              key={`${row.strong}${row.detail}`}
              className="mt-3.5 flex items-start gap-[11px] text-[14px] leading-relaxed"
            >
              <i
                aria-hidden="true"
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', DOT[row.tone])}
              />
              <div>
                <strong className="font-medium text-text-strong">{row.strong}</strong>
                {row.rest}
                <small className="mt-px block text-[13px] text-text-muted">{row.detail}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </HomeCard>
  );
}

/** The two-row frame: wide column + side column, collapsing below 1300px. */
export function HomeGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        'mb-[18px] grid grid-cols-[minmax(0,1.72fr)_minmax(360px,1fr)] gap-[18px] max-[1300px]:grid-cols-1',
        className,
      )}
    >
      {children}
    </section>
  );
}

/** The side column: stacked on desktop, two-up between 760 and 1300px. */
export function SideStack({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-[18px] max-[1300px]:grid max-[1300px]:grid-cols-2 max-md:grid-cols-1">
      {children}
    </div>
  );
}
