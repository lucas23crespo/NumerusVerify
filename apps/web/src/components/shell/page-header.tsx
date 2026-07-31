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
    <header className="mb-9 flex flex-wrap items-start justify-between gap-4">
      <div>
        {breadcrumb && breadcrumb.length > 0 && (
          <p className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
            {breadcrumb.map((crumb, index) => (
              <span
                key={crumb}
                className={index === breadcrumb.length - 1 ? 'text-brand-bright' : undefined}
              >
                {index > 0 && <span className="text-white/25"> / </span>}
                {crumb}
              </span>
            ))}
          </p>
        )}
        <h1 className="font-display text-[32px] font-semibold tracking-[-0.01em] text-text-strong">
          {title}
        </h1>
        {subtitle && (
          <p
            className={
              monoSubtitle
                ? 'mt-1.5 font-mono text-[13.5px] text-text-muted'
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
