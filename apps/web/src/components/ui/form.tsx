import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/**
 * A labelled field. `htmlFor`/`id` are wired by the caller so the label is
 * actually associated with its control — the mockups use bare `<label>` next
 * to bare `<input>`, which associates nothing.
 */
export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-5">
      {htmlFor ? (
        <label
          htmlFor={htmlFor}
          className="mb-2.5 block font-mono text-[10.5px] uppercase tracking-[0.1em] text-text-muted"
        >
          {label}
        </label>
      ) : (
        <p className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-text-muted">
          {label}
        </p>
      )}
      {children}
      {hint && <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">{hint}</p>}
    </div>
  );
}

const CONTROL =
  'w-full rounded-control border border-border bg-white/4 px-3.5 py-2.5 text-[13px] text-text ' +
  'outline-none transition-colors placeholder:text-white/30 focus-visible:border-brand-soft/50 ' +
  'focus-visible:ring-2 focus-visible:ring-brand-soft/40';

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL, className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(CONTROL, 'cursor-pointer', className)} {...props}>
      {children}
    </select>
  );
}
