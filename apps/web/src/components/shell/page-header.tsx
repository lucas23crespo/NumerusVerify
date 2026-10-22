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
    <header className="mt-[30px] mb-6 flex flex-wrap items-end justify-between gap-5">
      <div>
        {breadcrumb && breadcrumb.length > 0 && (
          <p className="mb-2 text-[13px] font-semibold tracking-[1.6px] text-brand-ink uppercase">
            {breadcrumb.map((crumb, index) => (
              <span
                key={crumb}
                className={index === breadcrumb.length - 1 ? undefined : 'text-text-muted'}
              >
                {index > 0 && <span className="text-text-faint"> / </span>}
                {crumb}
              </span>
            ))}
          </p>
        )}
        <h1 className="font-display text-[34px] leading-tight font-medium tracking-[-1.15px] text-text-strong max-md:text-[30px]">
          {title}
        </h1>
        {subtitle && (
          <p
            className={
              monoSubtitle
                ? 'mt-[7px] font-data text-[15px] text-text-muted'
                : 'mt-[7px] max-w-2xl text-[15px] text-text-muted'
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
