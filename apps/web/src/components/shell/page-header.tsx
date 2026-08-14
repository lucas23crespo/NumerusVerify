import type { ReactNode } from 'react';

/**
 * The topbar shared by every screen: optional breadcrumb, the page's only
 * `<h1>`, a subtitle, and a slot for controls on the right.
 */
export function PageHeader({
  breadcrumb,
  title,
  subtitle,
  monoSubtitle = false,
  action,
}: {
  breadcrumb?: readonly string[];
  title: string;
  subtitle?: string;
  /** `home.html` sets the subtitle in mono; the inner screens use body text. */
  monoSubtitle?: boolean;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        {breadcrumb && breadcrumb.length > 0 && (
          <p className="mb-2 text-[11px] font-medium tracking-[0.04em] text-text-muted">
            {breadcrumb.map((crumb, index) => (
              <span
                key={crumb}
                className={index === breadcrumb.length - 1 ? 'text-brand-ink' : undefined}
              >
                {index > 0 && <span className="text-text-faint"> / </span>}
                {crumb}
              </span>
            ))}
          </p>
        )}
        <h1 className="font-display text-[28px] leading-tight font-semibold tracking-[-0.025em] text-text-strong">
          {title}
        </h1>
        {subtitle && (
          <p
            className={
              monoSubtitle
                ? 'mt-1.5 font-mono text-[13px] text-text-muted'
                : 'mt-1.5 max-w-2xl text-[13.5px] text-text-muted'
            }
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}
