import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'ghost' | 'subtle' | 'danger';

/**
 * Four variants, and the ratio between them is the point: one primary per
 * screen, everything else `ghost`. A toolbar of five filled blue buttons tells
 * the reader nothing about which one to press.
 *
 * `primary` uses the brand at full strength on BOTH themes — Vivid Blue is
 * dark enough for white text on light, and the fill is large enough to read as
 * blue on dark. It is the one place the brand is used as a large area.
 */
const VARIANT: Record<Variant, string> = {
  primary:
    'border border-brand bg-brand text-text-on-brand shadow-[inset_0_1px_0_#ffffff30,0_6px_16px_#2057ed30] hover:bg-brand-deep',
  ghost: 'border border-border bg-surface text-text hover:bg-surface-hover',
  subtle: 'text-text-muted hover:bg-surface-hover hover:text-text-strong',
  danger: 'border border-state-error/40 bg-state-error-wash text-state-error-ink',
};

export function Button({
  variant = 'ghost',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    // A real `<button>`. The mockups style several controls as `div`s, which
    // lose focus, Enter/Space activation and the button role.
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center gap-[9px] rounded-[24px] px-4 py-2.5',
        'text-[14px] font-medium whitespace-nowrap transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT[variant],
        className,
      )}
      {...props}
    />
  );
}
