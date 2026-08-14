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
        <label htmlFor={htmlFor} className="mb-2 block text-[12.5px] font-medium text-text">
          {label}
        </label>
      ) : (
        <p className="mb-2 text-[12.5px] font-medium text-text">{label}</p>
      )}
      {children}
      {hint && <p className="mt-2 text-[11.5px] leading-relaxed text-text-faint">{hint}</p>}
    </div>
  );
}

// Focus thickens the border rather than adding a ring, so the control does not
// grow and shift the fields below it. The global `:focus-visible` outline in
// globals.css still applies on top for keyboard users.
const CONTROL =
  'w-full rounded-control border border-border bg-surface-sunk px-3.5 py-2.5 text-[13px] text-text ' +
  'transition-colors placeholder:text-text-faint focus:border-border-focus';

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
