import { cn } from '@/lib/cn';

/**
 * The mockups' `.tab-row`, as a real tablist: each tab is a button with the
 * `tab` role wired to its panel through `aria-controls`, which the mockup's
 * clickable `div`s cannot do.
 *
 * Pair every use with a `role="tabpanel"` carrying `id={tabPanelId(idBase, value)}`
 * and `aria-labelledby={tabId(idBase, value)}`.
 */
export const tabId = (idBase: string, id: string) => `${idBase}-tab-${id}`;
export const tabPanelId = (idBase: string, id: string) => `${idBase}-panel-${id}`;

export function Tabs<T extends string>({
  label,
  idBase,
  tabs,
  value,
  onChange,
}: {
  label: string;
  idBase: string;
  tabs: readonly (readonly [T, string])[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1">
      {tabs.map(([id, text]) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={tabId(idBase, id)}
          aria-selected={value === id}
          aria-controls={tabPanelId(idBase, id)}
          onClick={() => onChange(id)}
          className={cn(
            'cursor-pointer rounded-[24px] px-4 py-2 text-[15px] font-medium transition-colors',
            value === id
              ? 'bg-brand text-text-on-brand'
              : 'text-text-muted hover:bg-surface-hover hover:text-text-strong',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
