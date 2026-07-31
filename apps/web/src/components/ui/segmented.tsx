'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * The `period-toggle` from the mockups, as a real radio group.
 *
 * The mockup renders three `<button>`s and marks one `.active` with a class,
 * which tells assistive technology nothing about them being alternatives. A
 * radio group communicates "pick one of these" natively and gives arrow-key
 * navigation for free.
 */
export function Segmented({
  label,
  options,
  defaultValue,
}: {
  label: string;
  options: readonly string[];
  defaultValue: string;
}) {
  const name = useId();
  const [value, setValue] = useState(defaultValue);

  return (
    <fieldset className="flex shrink-0 gap-1 rounded-[11px] border border-border bg-white/4 p-[5px]">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option}
          className={cn(
            'cursor-pointer rounded-lg px-[18px] py-2 font-mono text-xs font-semibold transition-colors',
            'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-soft',
            value === option
              ? 'bg-brand text-text-strong shadow-[0_0_16px_rgb(30_63_212/0.5)]'
              : 'text-text-muted hover:text-text',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => setValue(option)}
            className="sr-only"
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
