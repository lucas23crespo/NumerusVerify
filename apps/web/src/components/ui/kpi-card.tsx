import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Card } from './card';

/**
 * Builds the two paths of a sparkline from a series of values.
 *
 * The mockups hard-code the `d` attribute, which means the drawing and the
 * numbers can drift apart silently. Deriving it keeps the shape honest about
 * the series it is given.
 */
function sparklinePaths(values: readonly number[], width = 200, height = 34) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const step = width / (values.length - 1);
  const points = values.map((value, index) => {
    const x = index * step;
    // 2px of padding top and bottom so the stroke is never clipped.
    const y = height - 2 - ((value - min) / span) * (height - 4);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M${points.join(' L')}`;
  return { line, area: `${line} L${width},${height} L0,${height} Z` };
}

export function Sparkline({ values, color }: { values: readonly number[]; color: string }) {
  const paths = sparklinePaths(values);
  if (!paths) return null;
  // Unique per colour so two sparklines never share a gradient id.
  const gradientId = `spark-${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <svg
      className="mt-3.5 h-[34px] w-full"
      viewBox="0 0 200 34"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={paths.area} fill={`url(#${gradientId})`} />
      <path
        d={paths.line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  unit,
  foot,
  delta,
  trend,
  trendColor,
  valueClassName,
}: {
  label: string;
  value: string;
  unit?: string;
  foot?: string;
  delta?: ReactNode;
  trend?: readonly number[];
  trendColor?: string;
  valueClassName?: string;
}) {
  return (
    // No border and no top rule: the tile is separated from the canvas by the
    // glass alone. `overflow-hidden` stays — the sparkline runs the full width
    // and would otherwise square off the rounded corners.
    <Card lift bordered={false} className="overflow-hidden px-[22px] pt-[22px] pb-[18px]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-text-muted">
          {label}
        </h3>
        {delta}
      </div>
      <p
        className={cn(
          'mt-3 font-display text-[34px] leading-none font-semibold text-text-strong',
          valueClassName,
        )}
      >
        {value}
        {unit && <span className="font-ui text-[15px] font-semibold text-text-muted"> {unit}</span>}
      </p>
      {foot && <p className="mt-1.5 text-[11.5px] text-text-muted">{foot}</p>}
      {trend && trendColor && <Sparkline values={trend} color={trendColor} />}
    </Card>
  );
}
