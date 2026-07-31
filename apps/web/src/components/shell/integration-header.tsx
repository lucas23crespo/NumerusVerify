import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { CheckIcon } from '@/components/ui/icons';

/**
 * The identity block at the top of each integration screen: mark, name,
 * description and connection status.
 *
 * The mockups repeat this in three files with the gradient and the status pill
 * inlined; here it takes the accent as a prop. The status reads "Conectado"
 * with a check glyph rather than a bare coloured dot (CLAUDE.md §6.5).
 */
export function IntegrationHeader({
  name,
  description,
  accent,
  mark,
  children,
}: {
  name: string;
  description: string;
  /** Two-colour gradient for the mark, e.g. `['#E8935C', '#E8A63D']`. */
  accent: readonly [string, string];
  mark: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card
      className="p-7"
      // The 2px accent rule the mockups put on each integration panel.
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-13 shrink-0 items-center justify-center rounded-[14px] text-white"
            style={{
              background: `linear-gradient(135deg, ${accent[0]}, ${accent[1]})`,
              boxShadow: `0 0 20px ${accent[0]}66`,
            }}
          >
            {mark}
          </span>
          <div>
            <h2 className="font-display text-[19px] font-semibold text-text-strong">{name}</h2>
            <p className="mt-0.5 text-xs text-text-muted">{description}</p>
          </div>
        </div>
        <p className="inline-flex shrink-0 items-center gap-2 rounded-capsule bg-state-ok/14 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-state-ok-text">
          <CheckIcon width="12" height="12" />
          Conectado
        </p>
      </div>
      {children && <div className="mt-2">{children}</div>}
    </Card>
  );
}
