import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The one and only home of the mockups' `.glass` treatment
 * (CLAUDE.md §6.4). Every panel, KPI tile and sub-navigation in the dashboard
 * composes this instead of re-declaring the gradient.
 */
export function Card({
  className,
  lift = false,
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
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-card border border-border',
        'bg-[linear-gradient(160deg,rgb(255_255_255/0.05),rgb(255_255_255/0.015))]',
        'backdrop-blur-[6px]',
        lift &&
          'transition-[transform,border-color,box-shadow] duration-200 ease-out hover:scale-[1.012] hover:border-white/14 hover:shadow-[0_16px_40px_-16px_rgb(0_0_0/0.75)]',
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
    <Card className={cn('p-7', className)}>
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
