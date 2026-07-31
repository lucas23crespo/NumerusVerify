/**
 * biome-ignore-all lint/a11y/noNoninteractiveTabindex: the single `tabIndex`
 * in this file puts the plot in the tab order so ← → can scrub the readout.
 * The rule exists to catch focus stops that do nothing; this one is the only
 * way a keyboard user reaches the figures at all, and each step is announced
 * through the aria-live region at the bottom of the component.
 */
'use client';

import { Fragment, useId, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * The multi-series area chart from `home.html`, made readable.
 *
 * Hand-rolled SVG rather than Recharts on purpose: this is a fidelity
 * prototype, and the mockup's look (gradient fills, the glowing endpoint) is a
 * handful of paths here versus a pile of custom Recharts renderers. The real
 * screens should use Recharts, as CLAUDE.md §5 says — this component is not
 * meant to survive the prototype.
 *
 * Geometry is derived from the values, so the picture cannot drift from the
 * numbers the way a hard-coded `d` attribute can.
 *
 * The readout is the point. A chart in an *auditing* product that will not
 * tell you what a point is worth is decoration: the whole job here is
 * reconciling exact figures, and "somewhere near 170" is not a figure.
 * Hovering, or arrowing through with the keyboard, names the month and every
 * series value at it.
 */
export type ChartLine = {
  readonly key: string;
  readonly color: string;
  readonly values: readonly number[];
};

const WIDTH = 620;
const HEIGHT = 240;
const PLOT_TOP = 10;
const PLOT_BOTTOM = 190;
const PAD_X = 10;

const NUMBER = new Intl.NumberFormat('es-CL', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function AreaLineChart({
  labels,
  lines,
  caption,
  unit = 'mil UF',
}: {
  labels: readonly string[];
  lines: readonly ChartLine[];
  caption: string;
  /** Shown after every value in the readout. Values carry no unit on their own. */
  unit?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gradientId = useId();
  // `null` means "no readout" — the resting state, not index 0.
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(...lines.flatMap((line) => [...line.values]));
  const scale = max || 1;
  const step = (WIDTH - PAD_X * 2) / Math.max(labels.length - 1, 1);

  const toPoints = (values: readonly number[]) =>
    values.map((value, index) => {
      const x = PAD_X + index * step;
      const y = PLOT_BOTTOM - (value / scale) * (PLOT_BOTTOM - PLOT_TOP);
      return { x, y };
    });

  /** Maps a pointer position to the nearest month, in viewBox units. */
  function pointerToIndex(clientX: number): number {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return 0;
    const x = ((clientX - box.left) / box.width) * WIDTH;
    const index = Math.round((x - PAD_X) / step);
    return Math.min(Math.max(index, 0), labels.length - 1);
  }

  function moveBy(delta: number) {
    setActive((current) => {
      const next = (current ?? 0) + delta;
      return Math.min(Math.max(next, 0), labels.length - 1);
    });
  }

  const activeLabel = active === null ? null : labels[active];

  return (
    <figure className="mt-2.5">
      <figcaption className="sr-only">{caption}</figcaption>

      <div className="relative">
        {/* The pointer handlers only widen the hit area to the whole plot, so
            nobody has to land on a 2px stroke to read a month. */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height="260"
          role="img"
          aria-label={caption}
          tabIndex={0}
          onMouseMove={(event) => setActive(pointerToIndex(event.clientX))}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive((current) => current ?? labels.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              moveBy(1);
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              moveBy(-1);
            } else if (event.key === 'Escape') {
              setActive(null);
            }
          }}
          className="rounded-control outline-none focus-visible:ring-2 focus-visible:ring-brand-soft"
        >
          <defs>
            {lines.map((line) => (
              <linearGradient
                key={line.key}
                id={`${gradientId}-${line.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={line.color} stopOpacity="0.3" />
                <stop offset="100%" stopColor={line.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {[PLOT_TOP, 70, 130, PLOT_BOTTOM].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2={WIDTH}
              y2={y}
              stroke={y === PLOT_BOTTOM ? 'rgb(255 255 255 / 0.1)' : 'rgb(255 255 255 / 0.06)'}
              strokeWidth="1"
            />
          ))}

          {/* The crosshair sits under the series so it never occludes a value. */}
          {active !== null && (
            <line
              x1={PAD_X + active * step}
              y1={PLOT_TOP - 4}
              x2={PAD_X + active * step}
              y2={PLOT_BOTTOM}
              stroke="rgb(255 255 255 / 0.28)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {lines.map((line, lineIndex) => {
            const points = toPoints(line.values);
            const d = `M${points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L')}`;
            const last = points.at(-1);
            const first = points[0];
            const hit = active === null ? undefined : points[active];
            return (
              <Fragment key={line.key}>
                {/* FICOM sits close to the axis; an area fill there is noise. */}
                {lineIndex < 2 && first && last && (
                  <path
                    d={`${d} L${last.x.toFixed(1)},${PLOT_BOTTOM} L${first.x.toFixed(1)},${PLOT_BOTTOM} Z`}
                    fill={`url(#${gradientId}-${line.key})`}
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={lineIndex === 0 ? 2.5 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {last && (
                  <circle cx={last.x} cy={last.y} r={lineIndex === 0 ? 4.5 : 4} fill={line.color} />
                )}
                {hit && (
                  <>
                    <circle cx={hit.x} cy={hit.y} r="7" fill={line.color} opacity="0.22" />
                    <circle
                      cx={hit.x}
                      cy={hit.y}
                      r="3.5"
                      fill="var(--color-canvas)"
                      stroke={line.color}
                      strokeWidth="2.5"
                    />
                  </>
                )}
              </Fragment>
            );
          })}

          {labels.map((label, index) => (
            <text
              key={label}
              x={PAD_X + index * step}
              y="212"
              fontSize="11"
              fill={index === active ? 'var(--color-text-strong)' : 'var(--color-text-muted)'}
              fontFamily="var(--font-mono)"
              textAnchor={index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'}
            >
              {label}
            </text>
          ))}
        </svg>

        {/* The readout is HTML, not SVG: real text wrapping and real tokens. */}
        {active !== null && activeLabel && (
          <div
            className={cn(
              'pointer-events-none absolute top-1 w-max min-w-[150px]',
              'rounded-control border border-white/12 bg-[#141A32]/95 px-3 py-2.5',
              'shadow-[0_12px_32px_-8px_rgb(0_0_0/0.7)] backdrop-blur-sm',
            )}
            style={{
              left: `${((PAD_X + active * step) / WIDTH) * 100}%`,
              // The card sits beside the crosshair, never on it, and swaps
              // sides at the midpoint. Centring it over the cursor would hide
              // the very points it is there to report.
              transform:
                active > (labels.length - 1) / 2
                  ? 'translateX(calc(-100% - 14px))'
                  : 'translateX(14px)',
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
              {activeLabel}
            </p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center gap-2.5 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: line.color }}
                  />
                  <span className="flex-1 font-mono text-[10.5px] text-text-muted">{line.key}</span>
                  <span className="font-mono text-[12px] font-semibold tabular-nums text-text-strong">
                    {NUMBER.format(line.values[active] ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1.5 border-t border-white/8 pt-1.5 text-right font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30">
              {unit}
            </p>
          </div>
        )}
      </div>

      {/* Screen readers get the same figures as sighted users, as prose. */}
      <p aria-live="polite" className="sr-only">
        {active !== null && activeLabel
          ? `${activeLabel}: ${lines
              .map((line) => `${line.key} ${NUMBER.format(line.values[active] ?? 0)} ${unit}`)
              .join(', ')}`
          : ''}
      </p>

      <ul className="mt-4 flex flex-wrap items-center gap-5">
        {lines.map((line) => (
          <li key={line.key} className="flex items-center gap-2 font-mono text-xs text-text-muted">
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ background: line.color }}
            />
            {line.key}
          </li>
        ))}
        <li className="ml-auto font-mono text-[10px] uppercase tracking-[0.1em] text-white/25">
          ← → para recorrer
        </li>
      </ul>
    </figure>
  );
}
