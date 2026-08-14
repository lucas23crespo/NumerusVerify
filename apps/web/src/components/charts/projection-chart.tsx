/**
 * The historic-plus-projection chart from `proyecciones.html`.
 *
 * Two things the mockup communicates with colour and dash pattern alone, and
 * which are restored here as text: the vertical divider is labelled
 * "PROYECCIÓN →", and the legend spells out which line is measured and which
 * is modelled. A projection drawn like a measurement is the kind of chart that
 * gets quoted back as fact.
 */
const WIDTH = 900;
const PLOT_TOP = 10;
const PLOT_BOTTOM = 205;
const PAD_X = 20;

export function ProjectionChart({
  historicLabels,
  projectedLabels,
  historic,
  base,
  low,
  bandHigh,
  bandLow,
  caption,
}: {
  historicLabels: readonly string[];
  projectedLabels: readonly string[];
  historic: readonly number[];
  /** Projected series include the last historic point so the lines join up. */
  base: readonly number[];
  low: readonly number[];
  bandHigh: readonly number[];
  bandLow: readonly number[];
  caption: string;
}) {
  const labels = [...historicLabels, ...projectedLabels];
  const max = Math.max(...bandHigh, ...historic, ...base) * 1.05;
  const step = (WIDTH - PAD_X * 2) / Math.max(labels.length - 1, 1);

  const x = (index: number) => PAD_X + index * step;
  const y = (value: number) => PLOT_BOTTOM - (value / max) * (PLOT_BOTTOM - PLOT_TOP);

  /** `offset` is the index the series starts at along the shared x axis. */
  const path = (values: readonly number[], offset: number) =>
    `M${values.map((value, i) => `${x(offset + i).toFixed(1)},${y(value).toFixed(1)}`).join(' L')}`;

  const projectionStart = historic.length - 1;
  const dividerX = x(projectionStart);

  const bandPath = `${path(bandHigh, projectionStart)} L${[...bandLow]
    .map(
      (value, i) =>
        `${x(projectionStart + bandLow.length - 1 - i).toFixed(1)},${y(value).toFixed(1)}`,
    )
    .join(' L')} Z`;

  return (
    <figure className="mt-2.5">
      <figcaption className="sr-only">{caption}</figcaption>
      <svg viewBox="0 0 900 260" width="100%" height="280" role="img" aria-label={caption}>
        <defs>
          <linearGradient id="proj-hist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-series-1)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-series-1)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="proj-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-series-2)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--color-series-2)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[PLOT_TOP, 75, 140, PLOT_BOTTOM].map((gridY) => (
          <line
            key={gridY}
            x1="0"
            y1={gridY}
            x2={WIDTH}
            y2={gridY}
            stroke={gridY === PLOT_BOTTOM ? 'var(--color-grid-strong)' : 'var(--color-grid)'}
          />
        ))}

        <line
          x1={dividerX}
          y1="0"
          x2={dividerX}
          y2="220"
          stroke="var(--color-grid-strong)"
          strokeDasharray="4 4"
        />
        <text
          x={dividerX + 8}
          y="18"
          fontSize="10"
          fill="var(--color-text-muted)"
          fontFamily="var(--font-mono)"
        >
          PROYECCIÓN →
        </text>

        <path d={bandPath} fill="url(#proj-band)" />

        <path
          d={`${path(historic, 0)} L${dividerX.toFixed(1)},${PLOT_BOTTOM} L${PAD_X},${PLOT_BOTTOM} Z`}
          fill="url(#proj-hist)"
        />
        <path
          d={path(historic, 0)}
          fill="none"
          stroke="var(--color-series-1)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d={path(base, projectionStart)}
          fill="none"
          stroke="var(--color-series-2)"
          strokeWidth="2.5"
          strokeDasharray="8 6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={path(low, projectionStart)}
          fill="none"
          stroke="var(--color-series-4)"
          strokeWidth="1.8"
          strokeDasharray="3 5"
          opacity="0.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx={dividerX}
          cy={y(historic.at(-1) ?? 0)}
          r="4.5"
          fill="var(--color-canvas)"
          stroke="var(--color-series-1)"
          strokeWidth="2"
        />
        <circle
          cx={x(labels.length - 1)}
          cy={y(base.at(-1) ?? 0)}
          r="4.5"
          fill="var(--color-series-2)"
        />

        {labels.map((label, index) => (
          <text
            key={label}
            x={x(index)}
            y="240"
            fontSize="11"
            fill="var(--color-text-muted)"
            fontFamily="var(--font-mono)"
            textAnchor={index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'}
          >
            {label}
          </text>
        ))}
      </svg>

      <ul className="mt-4 flex flex-wrap gap-5">
        <LegendItem color="var(--color-series-1)" kind="solid">
          Histórico real — medido
        </LegendItem>
        <LegendItem color="var(--color-series-2)" kind="dashed">
          Proyección — escenario base
        </LegendItem>
        <LegendItem color="var(--color-series-4)" kind="dotted">
          Proyección — asistencia -5%
        </LegendItem>
      </ul>
    </figure>
  );
}

function LegendItem({
  color,
  kind,
  children,
}: {
  color: string;
  kind: 'solid' | 'dashed' | 'dotted';
  children: string;
}) {
  const background =
    kind === 'solid'
      ? color
      : kind === 'dashed'
        ? `repeating-linear-gradient(90deg, ${color} 0 6px, transparent 6px 10px)`
        : `repeating-linear-gradient(90deg, ${color} 0 3px, transparent 3px 6px)`;

  return (
    <li className="flex items-center gap-2 font-mono text-xs text-text-muted">
      <span aria-hidden="true" className="h-0.5 w-5 rounded-full" style={{ background }} />
      {children}
    </li>
  );
}
