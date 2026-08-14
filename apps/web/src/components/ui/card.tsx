import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The surface every panel, tile and sub-navigation in the dashboard is built
 * from.
 *
 * Flat, deliberately. The previous design separated cards from the page with a
 * blurred pane over a lit gradient; this one uses a solid fill one step off the
 * canvas plus a 1px border, which is what makes the same component legible on
 * both themes. A blur cannot do that — frosted glass over white is just white,
 * so every glass panel would have had to be re-derived for the light theme.
 *
 * Depth comes from three things instead:
 *   1. the fill step — `--color-surface` sits above `--color-canvas` on dark
 *      and *below* it on light, so on either theme a card reads as the near
 *      thing;
 *   2. the hairline border;
 *   3. the shadow — only on hover, only when `lift` is on.
 */
export function Card({
  className,
  lift = false,
  bordered = true,
  children,
}: {
  className?: string;
  /**
   * Adds the "coming toward you" hover from `@utility card-lift`: a small rise
   * and scale, a brighter edge, a cast shadow. On by default for anything the
   * pointer is meant to land on.
   */
  lift?: boolean;
  /**
   * Draws the 1px edge. Turning it off on a flat theme costs more than it did
   * on the glass one — the fill step alone is subtle — so leave it on unless
   * the card sits inside another bordered container.
   *
   * A boolean rather than a `className` override, because `cn` is plain
   * concatenation: nothing here may depend on a later class winning.
   */
  bordered?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-card bg-surface',
        bordered && 'border border-border',
        lift && 'card-lift',
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A card with the standard padding used by every content panel, and a real
 * heading so the page keeps an outline.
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
    <Card lift className={cn('p-6', className)}>
      {(title || tag || action) && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-text-strong">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-1 text-[12.5px] text-text-muted">{subtitle}</p>}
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
    <span className="shrink-0 rounded-capsule bg-brand-wash px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.04em] text-brand-ink uppercase">
      {children}
    </span>
  );
}
