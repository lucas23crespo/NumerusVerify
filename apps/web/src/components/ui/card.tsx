import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The one and only home of the mockups' `.glass` treatment
 * (CLAUDE.md §6.4). Every panel, KPI tile and sub-navigation in the dashboard
 * composes this instead of re-declaring the gradient.
 *
 * Four layers make the glass:
 *
 *   1. `--glass-tint` — a dark, semi-transparent pane. Darker than the canvas
 *      on purpose: the bloom stays vivid in the gaps between cards and is
 *      dimmed where a card covers it, which is what reads as light passing
 *      *through* glass rather than bouncing off plastic;
 *   2. `--glass-sheen` — the reflection on the pane's face, brightest at the
 *      top-left as if the light sat above and behind the viewer;
 *   3. `backdrop-blur` + a heavy `backdrop-saturate`, which frost the bloom
 *      behind the card and push its colour, so a card over the blue reads
 *      blue and one over the violet reads violet;
 *   4. the lit rim and cast shadow of `--shadow-glass`.
 *
 * Note the fill gets DARKER, not lighter. On a dark theme a pale fill drags
 * the surface toward the text colour and costs legibility; this recipe buys
 * separation from colour and depth instead, and gains contrast doing it.
 */
export function Card({
  className,
  lift = false,
  bordered = true,
  children,
}: {
  className?: string;
  /**
   * Adds the "coming toward you" hover: a small scale, a brighter edge and a
   * cast shadow. Reserved for tile-sized cards. A full-width panel that scales
   * under the cursor reads as a glitch, not as depth, so `Panel` leaves it off.
   * The reduced-motion block in globals.css flattens the transition.
   */
  lift?: boolean;
  /**
   * Draws the 1px glass edge. Turn it off for a borderless tile: the fill,
   * the blur, the lit top rim and the cast shadow still separate the card from
   * the canvas, so losing the outline costs less than it would on a flat theme.
   *
   * A boolean rather than an override from `className`, because `cn` is plain
   * concatenation — nothing here may depend on a later class winning.
   */
  bordered?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-card shadow-glass',
        bordered && 'border border-border',
        // Colour and image are separate properties, so both `bg-*` utilities
        // apply — `cn` concatenates, it does not resolve conflicts.
        'bg-[var(--glass-tint)] bg-[image:var(--glass-sheen)]',
        'backdrop-blur-[28px] backdrop-saturate-[1.9]',
        lift &&
          'transition-[transform,border-color,box-shadow] duration-200 ease-out hover:scale-[1.012] hover:shadow-glass-lift',
        lift && bordered && 'hover:border-white/22',
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A card with the standard 28px padding used by every content panel.
 * `title` is rendered as a real heading so the page has an outline.
 *
 * Panels take the same `lift` hover as the KPI tiles. This used to be off
 * here — the worry was that a full-width panel scaling under the cursor reads
 * as a glitch rather than as depth — but the effect is what makes the surfaces
 * feel like one system, and the scale is small enough (1.2%) to stay legible
 * at panel width. If it ever does feel wrong on the widest panels, drop the
 * `hover:scale` from `Card` and keep the rim and shadow; those carry most of
 * the impression anyway.
 */
export function Panel({
  title,
  subtitle,
  tag,
  action,
  className,
  bodyClassName,
  children,
}: {
  title?: string;
  subtitle?: string;
  tag?: ReactNode;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <Card lift className={cn('p-7', className)}>
      {(title || tag || action) && (
        <div className="mb-2 flex items-start justify-between gap-4">
          <div>
            {title && (
              <h2 className="font-display text-[19px] font-semibold text-text-strong">{title}</h2>
            )}
            {subtitle && <p className="mt-1 text-xs text-text-muted">{subtitle}</p>}
          </div>
          {tag}
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}

/** The small monospace pill in a panel header (`6 MESES`, `PERIODO: JUL 2026`). */
export function PanelTag({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-micro border border-brand-soft/25 bg-brand-soft/10 px-3 py-[5px] font-mono text-[10.5px] text-brand-bright">
      {children}
    </span>
  );
}
