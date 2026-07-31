/**
 * The donut from `home.html`, with its arc lengths derived from the
 * percentages instead of hard-coded `stroke-dasharray` values.
 *
 * The chart is `aria-hidden`: the legend beside it already states every label
 * and percentage as text, so announcing the arcs again would just be noise.
 */
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export type DonutSegment = {
  readonly label: string;
  readonly percent: number;
  readonly color: string;
};

export function Donut({
  segments,
  total,
  totalLabel = 'TOTAL',
}: {
  segments: readonly DonutSegment[];
  total: string;
  totalLabel?: string;
}) {
  let offset = 0;

  return (
    <svg viewBox="0 0 140 140" width="150" height="150" aria-hidden="true" focusable="false">
      <circle
        cx="70"
        cy="70"
        r={RADIUS}
        fill="none"
        stroke="rgb(255 255 255 / 0.06)"
        strokeWidth="15"
      />
      {segments.map((segment) => {
        const length = (segment.percent / 100) * CIRCUMFERENCE;
        const dashOffset = -offset;
        offset += length;
        return (
          <circle
            key={segment.label}
            cx="70"
            cy="70"
            r={RADIUS}
            fill="none"
            stroke={segment.color}
            strokeWidth="15"
            strokeDasharray={`${length.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
            strokeDashoffset={dashOffset.toFixed(2)}
            strokeLinecap="round"
            transform="rotate(-90 70 70)"
          />
        );
      })}
      <text
        x="70"
        y="66"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontSize="24"
        fontWeight="600"
        fill="var(--color-text-strong)"
      >
        {total}
      </text>
      <text
        x="70"
        y="84"
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fontSize="9"
        fill="var(--color-text-muted)"
        letterSpacing="1"
      >
        {totalLabel}
      </text>
    </svg>
  );
}
