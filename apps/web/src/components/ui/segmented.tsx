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
    <fieldset className="flex shrink-0 gap-1 rounded-control border border-border bg-surface-sunk p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option}
          className={cn(
            'cursor-pointer rounded-micro px-4 py-1.5 text-[12.5px] font-medium transition-colors',
            'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-border-focus',
            value === option
              ? 'bg-brand text-text-on-brand'
              : 'text-text-muted hover:bg-surface-hover hover:text-text-strong',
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
