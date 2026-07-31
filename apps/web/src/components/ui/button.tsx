import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'ghost';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-brand text-text-strong shadow-[0_0_18px_rgb(30_63_212/0.45)] hover:bg-brand/85',
  ghost: 'border border-border bg-white/4 text-text hover:bg-white/8',
};

/**
 * A real `<button>`. The mockups style several controls as `div`s, which lose
 * focus, Enter/Space activation and the button role (CLAUDE.md §6.5).
 */
export function Button({
  variant = 'ghost',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-control px-4 py-2.5',
        'text-[13px] font-semibold transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-brand-soft',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT[variant],
        className,
      )}
      {...props}
    />
  );
}
