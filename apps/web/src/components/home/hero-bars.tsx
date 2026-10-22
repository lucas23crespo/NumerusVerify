'use client';

import { useState } from 'react';
import { changePermille, formatMilUf, formatPermille, formatUf, MONTHS } from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { ChartIcon } from '../ui/icons';

export type HeroSeries = {
  readonly key: string;
  readonly label: string;
  /** Colour ON the blue gradient — these are graphic colours, not page tokens. */
  readonly color: string;
  /** dUF per month, aligned with `MONTHS`. */
  readonly values: readonly number[];
  /** Why the series is off for this scope, e.g. FICOM in a Gratuidad colegio. */
  readonly disabledReason?: string;
};

/**
 * The hero card of the approved home: blue gradient, the current-month total,
 * the split by component and six stacked bars with the total over each month
 * and the current month highlighted.
 *
 * Every number is a sum of `series` — the card never receives a total it could
 * disagree with. A component that does not apply to the scope is shown
 * disabled with its reason, never silently dropped (CEO review).
 */
export function HeroBars({
  title,
  figureLabel,
  series,
  note,
}: {
  title: string;
  figureLabel: string;
  series: readonly HeroSeries[];
  note: string;
}) {
  const [range, setRange] = useState<6 | 3>(6);
  const [focus, setFocus] = useState<{ month: number; key: string } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);

  const current = MONTHS.length - 1;
  const totals = MONTHS.map((_, m) => series.reduce((acc, s) => acc + (s.values[m] ?? 0), 0));
  const total = totals[current] ?? 0;
  const previous = totals[current - 1] ?? 0;
  const change = changePermille(previous, total);
  const start = MONTHS.length - range;

  const focused = focus ? series.find((s) => s.key === focus.key) : undefined;
  const readout =
    focus && focused
      ? `${MONTHS[focus.month]} · ${focused.label}: ${formatUf(focused.values[focus.month] ?? 0)} UF`
      : null;

  return (
    <article
      className={cn(
        'relative flex min-w-0 flex-col overflow-hidden rounded-[24px] px-6 pt-[22px] pb-4 text-white',
        'border border-[#6f8fff66] shadow-[0_16px_40px_#2057ed2e] max-md:px-4',
        // The approved hero: deep navy → brand → violet, lit from two corners.
        'bg-[radial-gradient(ellipse_at_100%_105%,#8b7dff_0%,transparent_45%),radial-gradient(ellipse_at_82%_-5%,#4f8dff_0%,transparent_50%),linear-gradient(130deg,#0a2275_0%,#2057ed_52%,#4a3fe6_100%)]',
      )}
    >
      {/* The faint grid, fading in from the left. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(#ffffff26_1px,transparent_1px),linear-gradient(90deg,#ffffff26_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(90deg,transparent_10%,#000)]"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[18px] font-medium tracking-[-0.2px]">
          <ChartIcon width="18" height="18" aria-hidden="true" className="opacity-80" />
          {title}
        </h2>
        <label className="relative">
          <span className="sr-only">Rango del gráfico</span>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value === '3' ? 3 : 6)}
            className="min-h-10 cursor-pointer appearance-none rounded-[12px] border border-[#ffffff33] bg-[#ffffff14] py-2 pr-9 pl-3.5 text-[14px] font-medium text-white [color-scheme:dark] hover:bg-[#ffffff22]"
          >
            <option value="6" className="bg-[#13246b]">
              Últimos 6 meses
            </option>
            <option value="3" className="bg-[#13246b]">
              Últimos 3 meses
            </option>
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px]"
          >
            ▾
          </span>
        </label>
      </div>

      <div className="relative mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[14px] text-[#d3defc]">{figureLabel}</p>
          <p className="mt-1.5 font-data text-[40px] leading-[1.1] font-medium tracking-[-1.8px]">
            {formatUf(total)}
            <span className="ml-1 text-[20px] font-normal tracking-normal opacity-70">UF</span>
          </p>
          <p className="mt-2.5 flex items-center gap-2 text-[14px] text-[#d3defc]">
            <b className="rounded-[8px] border border-[#ffffff26] bg-[#ffffff22] px-2 py-0.5 font-semibold text-white">
              {change >= 0 ? '↗' : '↘'} {formatPermille(Math.abs(change))}%
            </b>
            vs. {MONTHS[current - 1]?.toLowerCase()} ({formatUf(previous)} UF)
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 max-md:w-full" aria-label="Desglose del mes en curso">
          {series.map((s) => (
            <li
              key={s.key}
              title={s.disabledReason}
              onPointerEnter={() => !s.disabledReason && setHighlight(s.key)}
              onPointerLeave={() => setHighlight(null)}
              className={cn(
                'flex min-w-[92px] flex-col rounded-[14px] border px-3 py-[7px] transition-colors',
                'max-md:min-w-0 max-md:flex-1',
                highlight === s.key
                  ? 'border-[#ffffff59] bg-[#ffffff26]'
                  : 'border-[#ffffff1f] bg-[#ffffff12]',
                s.disabledReason && 'opacity-55',
              )}
            >
              <span className="flex items-center gap-[7px] text-[13px] text-[#d3defc]">
                <i
                  aria-hidden="true"
                  className="inline-block size-[9px] rounded-[3px]"
                  style={{
                    background: s.disabledReason ? 'transparent' : s.color,
                    outline: `1px solid ${s.color}`,
                  }}
                />
                {s.label}
              </span>
              {s.disabledReason ? (
                <strong className="text-[13px] font-medium">No aplica</strong>
              ) : (
                <strong className="font-data text-[16px] font-medium tracking-[-0.3px]">
                  {formatMilUf(s.values[current] ?? 0)}
                  <small className="ml-[3px] text-[12px] font-normal text-[#c7d3f5]">mil UF</small>
                </strong>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-2.5 flex flex-1 flex-col">
        <div className="mb-0.5 flex justify-between text-[13px] text-[#c9d5f5]">
          <span>Miles de UF</span>
          <span>
            {MONTHS[start]} — {MONTHS[current]} 2026
          </span>
        </div>
        <Bars
          series={series}
          totals={totals}
          start={start}
          current={current}
          highlight={highlight}
          onFocus={setFocus}
        />
        <div className="mt-auto flex flex-wrap justify-between gap-3.5 border-t border-[#ffffff1f] pt-2.5 text-[13px] text-[#c9d5f5]">
          <span>{note}</span>
          <span aria-live="polite" className="max-md:hidden">
            {/* The tooltip shows the figure; this line only announces it. */}
            <span className="sr-only">{readout}</span>
            Pasa el cursor sobre una barra para ver su monto
          </span>
        </div>
      </div>
    </article>
  );
}

/** Smallest height a non-zero segment is drawn at, in chart units. */
const MIN_SEGMENT = 7;

type Hover = { month: number; key: string; x: number; y: number };

function Bars({
  series,
  totals,
  start,
  current,
  highlight,
  onFocus,
}: {
  series: readonly HeroSeries[];
  totals: readonly number[];
  start: number;
  current: number;
  /** A series hovered in the legend: the others fade back. */
  highlight: string | null;
  onFocus: (focus: { month: number; key: string } | null) => void;
}) {
  const [hover, setHover] = useState<Hover | null>(null);
  const W = 620;
  const H = 210;
  const top = 26;
  const base = H - 32;
  const left = 8;
  const right = W - 8;
  const months = MONTHS.slice(start);
  const max = Math.max(...totals.slice(start), 1);
  const scale = (base - top) / max;
  const band = (right - left) / months.length;
  const barW = Math.min(66, band * 0.52);
  const gap = 2;

  const hovered = hover ? series.find((s) => s.key === hover.key) : undefined;
  const hoveredValue = hover && hovered ? (hovered.values[hover.month] ?? 0) : 0;
  const hoveredTotal = hover ? (totals[hover.month] ?? 0) : 0;

  function enter(event: React.PointerEvent, month: number, key: string) {
    setHover({ month, key, x: event.clientX, y: event.clientY });
    onFocus({ month, key });
  }

  function leave() {
    setHover(null);
    onFocus(null);
  }

  return (
    <>
      {/* The chart is a picture for pointer users; the same figures are in this
          table for keyboard and screen-reader users. */}
      <table className="sr-only">
        <caption>Monto mensual por componente, en UF</caption>
        <thead>
          <tr>
            <th scope="col">Mes</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {months.map((label, i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {series.map((s) => (
                <td key={s.key}>
                  {s.disabledReason ? 'No aplica' : formatUf(s.values[start + i] ?? 0)}
                </td>
              ))}
              <td>{formatUf(totals[start + i] ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
        aria-hidden="true"
        onPointerLeave={leave}
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={left}
            x2={right}
            y1={base - (base - top) * f}
            y2={base - (base - top) * f}
            stroke="#ffffff26"
            strokeDasharray="2 5"
          />
        ))}
        {months.map((label, i) => {
          const m = start + i;
          const x = left + i * band + band / 2 - barW / 2;
          const isCurrent = m === current;
          const columnHovered = hover?.month === m;
          const dimmed = hover !== null && !columnHovered;
          const barH = (totals[m] ?? 0) * scale;

          // Proportional heights, except that a non-zero segment is never drawn
          // thinner than MIN_SEGMENT — otherwise FICOM neto (≈2 % of a month)
          // renders as a hairline that reads as a glitch. The difference is
          // taken from the tallest segment, so the bar keeps its true total
          // height, and the exact figures are in the tooltip and the table.
          const live = series.filter((s) => !s.disabledReason && (s.values[m] ?? 0) > 0);
          const raw = live.map((s) => (s.values[m] ?? 0) * scale);
          const lifted = raw.map((h) => Math.max(h, MIN_SEGMENT));
          const excess = lifted.reduce((a, b) => a + b, 0) - barH;
          const tallest = raw.indexOf(Math.max(...raw));
          if (tallest >= 0 && excess > 0) lifted[tallest] = (lifted[tallest] ?? 0) - excess;

          let y = base;
          const segments = live.map((s, k) => {
            const h = lifted[k] ?? 0;
            y -= h;
            return { s, y, h };
          });
          const totalY = base - barH;
          const clipId = `hero-clip-${m}`;

          return (
            <g key={label}>
              <clipPath id={clipId}>
                <rect x={x} y={totalY} width={barW} height={barH} rx={8} />
              </clipPath>
              {/* A soft column behind the hovered month, as in the mockup. */}
              {columnHovered && (
                <rect
                  x={x - 10}
                  y={top - 18}
                  width={barW + 20}
                  height={base - top + 18}
                  rx={12}
                  fill="#ffffff14"
                />
              )}
              <g
                clipPath={`url(#${clipId})`}
                className="transition-opacity duration-150"
                opacity={dimmed ? 0.55 : isCurrent || columnHovered ? 1 : 0.86}
              >
                {segments.map(({ s, y: sy, h }) => {
                  const faded =
                    (highlight !== null && highlight !== s.key) ||
                    (columnHovered && hover?.key !== s.key);
                  return (
                    // biome-ignore lint/a11y/noStaticElementInteractions: a pointer-only readout inside an aria-hidden chart; the same figures are in the sr-only table above
                    <rect
                      key={s.key}
                      x={x}
                      y={sy}
                      width={barW}
                      height={Math.max(h - gap, 1)}
                      fill={s.color}
                      opacity={faded ? 0.45 : 1}
                      onPointerEnter={(event) => enter(event, m, s.key)}
                      onPointerMove={(event) => enter(event, m, s.key)}
                      className="cursor-pointer transition-opacity duration-150"
                    />
                  );
                })}
              </g>
              <text
                x={x + barW / 2}
                y={totalY - 8}
                textAnchor="middle"
                className={cn(
                  'font-data text-[14px]',
                  isCurrent || columnHovered ? 'font-semibold' : 'font-medium',
                )}
                fill={isCurrent || columnHovered ? '#ffffff' : '#e6ecff'}
              >
                {formatMilUf(totals[m] ?? 0)}
              </text>
              <text
                x={x + barW / 2}
                y={H - 8}
                textAnchor="middle"
                className={cn('text-[14px]', (isCurrent || columnHovered) && 'font-semibold')}
                fill={isCurrent || columnHovered ? '#ffffff' : '#c3d0ea'}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* The mockup's tooltip: dark card, follows the pointer, never under it. */}
      {hover && hovered && (
        <div
          role="status"
          className="pointer-events-none fixed z-40 min-w-[170px] rounded-[14px] border border-[#3d4350] bg-[#171b24] px-3.5 py-2.5 text-white shadow-[0_10px_26px_#0003]"
          style={{
            left: Math.min(
              hover.x + 14,
              (typeof window === 'undefined' ? 1200 : window.innerWidth) - 200,
            ),
            top: Math.max(hover.y - 84, 10),
          }}
        >
          <small className="flex items-center gap-1.5 text-[12px] text-[#a9b6cc]">
            <i
              className="inline-block size-2 rounded-[3px]"
              style={{ background: hovered.color }}
            />
            {MONTHS[hover.month]} 2026 · {hovered.label}
          </small>
          <strong className="mt-0.5 block font-data text-[17px] font-semibold">
            {formatUf(hoveredValue)} UF
          </strong>
          <span className="block text-[12px] text-[#a9b6cc]">
            {hoveredTotal
              ? formatPermille(Math.round((hoveredValue * 1000) / hoveredTotal))
              : '0,0'}
            % del mes · total {formatUf(hoveredTotal)} UF
          </span>
        </div>
      )}
    </>
  );
}
