import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CheckIcon, ClockIcon, ErrorIcon, MinusIcon, WarningIcon } from './icons';

export type Tone = 'ok' | 'warning' | 'error' | 'pending' | 'neutral';

/**
 * The mockups distinguish states with a coloured dot alone. This app requires
 * icon + text + colour, so each tone carries a *distinct* glyph: a colour-blind
 * reader tells "Conforme" from "Con diferencia" by shape, and a screen-reader
 * user by the label.
 *
 * The `-wash` fill and the `-ink` text are separate tokens per state because
 * they theme differently: the fill is a low-alpha tint of one fixed hue on both
 * themes, but the text has to darken on light to stay above AA on it.
 */
const TONE: Record<Tone, { className: string; Icon: typeof CheckIcon }> = {
  ok: { className: 'bg-state-ok-wash text-state-ok-ink', Icon: CheckIcon },
  warning: { className: 'bg-state-warning-wash text-state-warning-ink', Icon: WarningIcon },
  error: { className: 'bg-state-error-wash text-state-error-ink', Icon: ErrorIcon },
  pending: { className: 'bg-state-pending-wash text-state-pending-ink', Icon: ClockIcon },
  neutral: { className: 'bg-surface-hover text-text-muted', Icon: MinusIcon },
};

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { className, Icon } = TONE[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[5px] whitespace-nowrap rounded-[15px] py-1 pr-[9px] pl-[7px]',
        'text-[13px] font-medium',
        className,
      )}
    >
      <Icon width="13" height="13" />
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
        'shrink-0 rounded-[20px] px-[9px] py-1 text-[13px] font-medium whitespace-nowrap',
        TONE[tone].className,
      )}
    >
      <span aria-hidden="true">{direction === 'up' ? '↑' : '↓'}</span>
      <span className="sr-only">{direction === 'up' ? 'sube' : 'baja'}</span> {children}
    </span>
  );
}
