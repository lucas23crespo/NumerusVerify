import type { Tone } from './badge';
import { CheckIcon, DocumentIcon, ErrorIcon, WarningIcon } from './icons';

/**
 * The icon + text + timestamp feed used by both `home.html` ("Actividad
 * reciente") and `seguridad.html` ("Registro de accesos"). One component, two
 * screens (CLAUDE.md §6.4).
 */
export type ActivityEntry = {
  readonly tone: Extract<Tone, 'ok' | 'warning' | 'error' | 'neutral'>;
  readonly strong: string;
  readonly rest: string;
  readonly time: string;
};

const ICON = {
  error: ErrorIcon,
  ok: CheckIcon,
  warning: WarningIcon,
  neutral: DocumentIcon,
} as const;

const TONE = {
  error: 'bg-state-error-wash text-state-error-ink',
  ok: 'bg-state-ok-wash text-state-ok-ink',
  warning: 'bg-state-warning-wash text-state-warning-ink',
  neutral: 'bg-surface-hover text-text-muted',
} as const;

export function ActivityList({ entries }: { entries: readonly ActivityEntry[] }) {
  return (
    <ul className="mt-1.5">
      {entries.map((entry) => {
        const Icon = ICON[entry.tone];
        return (
          <li
            key={`${entry.strong}-${entry.time}`}
            className="flex gap-3.5 border-b border-border py-3.5 last:border-b-0"
          >
            <span
              className={`flex size-[34px] shrink-0 items-center justify-center rounded-control ${TONE[entry.tone]}`}
            >
              <Icon width="15" height="15" />
            </span>
            <div>
              <p className="text-[13px] text-text">
                <b className="font-bold text-text-strong">{entry.strong}</b>
                {entry.rest}
              </p>
              <p className="mt-1 font-mono text-[10.5px] text-text-muted">{entry.time}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
