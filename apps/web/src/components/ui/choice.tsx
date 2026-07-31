'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * The mockups' `.pill-group`, as a real radio (`single`) or checkbox
 * (`multiple`) group.
 *
 * Which one a group is matters: "Estado del voucher" picks one of three,
 * "Subvenciones a incluir" picks any of four. The mockup styles both
 * identically, so the difference is invisible until you try to use it.
 */
export function PillGroup({
  label,
  options,
  defaultSelected,
  mode,
}: {
  label: string;
  options: readonly string[];
  defaultSelected: readonly string[];
  mode: 'single' | 'multiple';
}) {
  const name = useId();
  const [selected, setSelected] = useState<readonly string[]>(defaultSelected);

  const toggle = (option: string) => {
    if (mode === 'single') {
      setSelected([option]);
      return;
    }
    setSelected((current) =>
      current.includes(option) ? current.filter((it) => it !== option) : [...current, option],
    );
  };

  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <label
            key={option}
            className={cn(
              'cursor-pointer rounded-capsule border px-3.5 py-2 text-[12.5px] font-semibold transition-colors',
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-soft',
              isSelected
                ? 'border-brand-soft/40 bg-brand-soft/15 text-text-strong'
                : 'border-border bg-white/3 text-text-muted hover:bg-white/6',
            )}
          >
            <input
              type={mode === 'single' ? 'radio' : 'checkbox'}
              name={mode === 'single' ? name : undefined}
              value={option}
              checked={isSelected}
              onChange={() => toggle(option)}
              className="sr-only"
            />
            {option}
          </label>
        );
      })}
    </fieldset>
  );
}

/** The report-type card grid: one choice out of five, so a radio group. */
export function CardChoiceGroup({
  label,
  options,
  defaultSelected,
}: {
  label: string;
  options: readonly {
    name: string;
    description: string;
    badge?: string;
    color: string;
  }[];
  defaultSelected: string;
}) {
  const name = useId();
  const [selected, setSelected] = useState(defaultSelected);

  return (
    <fieldset className="grid gap-2.5 sm:grid-cols-2">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const isSelected = selected === option.name;
        return (
          <label
            key={option.name}
            className={cn(
              'relative cursor-pointer rounded-control border p-3.5 transition-colors',
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-soft',
              isSelected
                ? 'border-brand-soft/45 bg-brand-soft/10'
                : 'border-border bg-white/3 hover:bg-white/6',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.name}
              checked={isSelected}
              onChange={() => setSelected(option.name)}
              className="sr-only"
            />
            {option.badge && (
              <span className="absolute top-2.5 right-2.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-state-pending">
                {option.badge}
              </span>
            )}
            <span
              aria-hidden="true"
              className="mb-2.5 flex size-7 items-center justify-center rounded-lg"
              style={{ background: `${option.color}26` }}
            >
              <span className="size-2.5 rounded-full" style={{ background: option.color }} />
            </span>
            <span className="block text-[13px] font-bold text-text-strong">{option.name}</span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-text-muted">
              {option.description}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

/**
 * The mockups' `.toggle`. A checkbox with `role`-free native semantics: a
 * screen reader announces "checked"/"not checked" and the label says what it
 * controls, which the mockup's two nested `div`s cannot do.
 */
export function Toggle({
  label,
  defaultOn,
  /** Renders ACTIVADO / DESACTIVADO beside the switch, as the mockups do. */
  showStatus = false,
}: {
  label: string;
  defaultOn: boolean;
  showStatus?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);

  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-2.5">
      <span className="sr-only">{label}</span>
      <input type="checkbox" checked={on} onChange={() => setOn(!on)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          'flex h-5 w-9 items-center rounded-capsule border p-0.5 transition-colors',
          'peer-focus-visible:ring-2 peer-focus-visible:ring-brand-soft',
          on
            ? 'justify-end border-brand-soft/40 bg-brand'
            : 'justify-start border-border bg-white/8',
        )}
      >
        <span className="size-3.5 rounded-full bg-white shadow-sm" />
      </span>
      {showStatus && (
        <span
          aria-hidden="true"
          className={cn(
            'w-[86px] font-mono text-[10px] tracking-[0.08em]',
            on ? 'text-state-ok-text' : 'text-text-muted',
          )}
        >
          {on ? 'ACTIVADO' : 'DESACTIVADO'}
        </span>
      )}
    </label>
  );
}
