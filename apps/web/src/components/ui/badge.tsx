import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CheckIcon, ClockIcon, ErrorIcon, MinusIcon, WarningIcon } from './icons';

export type Tone = 'ok' | 'warning' | 'error' | 'pending' | 'neutral';

/**
 * The mockups distinguish states with a coloured dot alone. CLAUDE.md §6.5
 * requires icon + text + colour, so each tone carries a *distinct* glyph:
 * a colour-blind reader tells "Válido" from "Discrepancia" by shape, and a
 * screen-reader user by the label.
 */
const TONE: Record<Tone, { className: string; Icon: typeof CheckIcon }> = {
  ok: { className: 'bg-state-ok/15 text-state-ok-text', Icon: CheckIcon },
  warning: { className: 'bg-state-warning/16 text-state-warning', Icon: WarningIcon },
  error: { className: 'bg-state-error/18 text-state-error-text', Icon: ErrorIcon },
  pending: { className: 'bg-state-pending/16 text-state-pending', Icon: ClockIcon },
  neutral: { className: 'bg-surface text-state-neutral', Icon: MinusIcon },
};

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { className, Icon } = TONE[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-capsule px-2.5 py-1',
        'font-mono text-[10.5px] font-semibold',
        className,
      )}
    >
      <Icon width="11" height="11" />
      {children}
    </span>
  );
}

/**
 * The delta pill on a KPI tile (`↑ 4.2%`). The arrow is text, not an icon, so
 * it survives being read aloud, and `direction` is spelled out for the same
 * reason.
 */
export function Delta({
  direction,
  tone = 'ok',
  children,
}: {
  direction: 'up' | 'down';
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-capsule px-2.5 py-1 font-mono text-[11px] font-semibold',
        TONE[tone].className,
      )}
    >
      <span aria-hidden="true">{direction === 'up' ? '↑' : '↓'}</span>
      <span className="sr-only">{direction === 'up' ? 'sube' : 'baja'}</span> {children}
    </span>
  );
}
