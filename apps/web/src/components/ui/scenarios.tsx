'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * The scenario pills on the projections screen.
 *
 * Like `Segmented`, these are mutually exclusive, so they are a radio group
 * rather than three `div`s with an `.active` class. The colour swatch is
 * decorative — the label carries the meaning.
 */
export function Scenarios({
  scenarios,
}: {
  scenarios: readonly { label: string; color: string }[];
}) {
  const name = useId();
  const [selected, setSelected] = useState(scenarios[0]?.label ?? '');

  return (
    <fieldset className="mb-5 flex flex-wrap gap-2.5">
      <legend className="sr-only">Escenario de proyección</legend>
      {scenarios.map((scenario) => (
        <label
          key={scenario.label}
          className={cn(
            'flex cursor-pointer items-center gap-2.5 rounded-capsule border px-4 py-2',
            'text-[12.5px] font-semibold transition-colors',
            'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-soft',
            selected === scenario.label
              ? 'border-brand-soft/40 bg-brand-soft/12 text-text-strong'
              : 'border-border bg-white/3 text-text-muted hover:bg-white/6',
          )}
        >
          <input
            type="radio"
            name={name}
            value={scenario.label}
            checked={selected === scenario.label}
            onChange={() => setSelected(scenario.label)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ background: scenario.color }}
          />
          {scenario.label}
        </label>
      ))}
    </fieldset>
  );
}
