'use client';

import { useId, useRef } from 'react';
import { cn } from '@/lib/cn';
import {
  ALL_SCOPE,
  ESTABLECIMIENTOS,
  scopeDetail,
  scopeLabel,
  type TenantScope,
  TOTAL_ESTABLECIMIENTOS,
} from '@/lib/tenant';
import { CheckIcon, ChevronUpDownIcon } from '../ui/icons';
import { useTenantScope } from './tenant-context';

/**
 * Switches the scope every screen is read under.
 *
 * Built on the native Popover API (`popover` + `popovertarget`), which gives
 * light-dismiss, Esc, and top-layer stacking without a click-outside listener
 * or a z-index fight. Same reasoning as the `<dialog>` behind the ⌘K palette:
 * the platform already ships the fiddly parts.
 *
 * The button is the app's statement of *what you are looking at*, so it is the
 * first thing in the sidebar and it always shows the current scope — never a
 * bare "Cambiar". A user who cannot tell at a glance which establecimiento is
 * on screen is one misread away from filing a claim against the wrong RBD.
 */
export function TenantSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { scope, setScope } = useTenantScope();

  function select(next: TenantScope) {
    setScope(next);
    popoverRef.current?.hidePopover();
  }

  /**
   * A popover lives in the top layer, so it is positioned against the viewport
   * and not against this container — a hard-coded offset would drift the
   * moment anything above the switcher changes height. Measuring the trigger
   * as the panel opens keeps the two attached.
   *
   * CSS anchor positioning will replace this outright once Safari ships it.
   */
  function positionPanel(event: { newState: string }) {
    if (event.newState !== 'open') return;
    const trigger = buttonRef.current?.getBoundingClientRect();
    const panel = popoverRef.current;
    if (!trigger || !panel) return;
    panel.style.top = `${trigger.bottom + 6}px`;
    panel.style.left = `${trigger.left}px`;
  }

  const isAll = scope.kind === 'all';

  return (
    <div className={cn('relative', collapsed ? 'mb-1' : 'mb-3')}>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={popoverId}
        {...(collapsed ? { title: `Ámbito: ${scopeLabel(scope)} — ${scopeDetail(scope)}` } : {})}
        className={cn(
          'flex cursor-pointer items-center rounded-xl border border-white/8',
          'bg-white/[0.03] text-left transition-colors outline-none',
          'hover:border-white/14 hover:bg-white/6',
          'focus-visible:ring-2 focus-visible:ring-brand-soft',
          collapsed ? 'size-12 justify-center' : 'w-full gap-2.5 px-2.5 py-2.5',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-[10.5px] font-semibold',
            isAll
              ? 'border border-white/12 bg-white/6 text-text-muted'
              : 'border border-brand-soft/30 bg-brand-soft/15 text-brand-bright',
          )}
        >
          {isAll ? String(TOTAL_ESTABLECIMIENTOS) : scope.rbd.slice(0, 2)}
        </span>
        {collapsed ? (
          <span className="sr-only">
            Cambiar ámbito de lectura. Actual: {scopeLabel(scope)}, {scopeDetail(scope)}
          </span>
        ) : (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-semibold text-white/90">
                {scopeLabel(scope)}
              </span>
              <span className="block truncate font-mono text-[10px] text-text-muted">
                {scopeDetail(scope)}
              </span>
            </span>
            <ChevronUpDownIcon
              width="15"
              height="15"
              aria-hidden="true"
              className="shrink-0 text-text-muted"
            />
          </>
        )}
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        onBeforeToggle={positionPanel}
        className={cn(
          'm-0 w-[264px] rounded-card border border-white/12 p-2',
          'bg-[linear-gradient(160deg,#141A32,#0C1224)] text-text',
          'shadow-[0_24px_60px_-16px_rgb(0_0_0/0.85)]',
          // `positionPanel` sets top/left as it opens; these are the values it
          // overwrites, and the resting position if the measurement fails.
          'fixed top-[104px] left-[22px]',
        )}
      >
        <p className="px-2 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          Ámbito de lectura
        </p>

        <ScopeOption
          selected={isAll}
          label="Todos los colegios"
          detail={`${TOTAL_ESTABLECIMIENTOS} RBD`}
          onSelect={() => select(ALL_SCOPE)}
        />

        <p className="mt-1.5 border-t border-white/8 px-2 pt-2.5 pb-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          Establecimiento
        </p>

        <ul className="max-h-[280px] overflow-y-auto">
          {ESTABLECIMIENTOS.map((option) => (
            <li key={option.rbd}>
              <ScopeOption
                selected={scope.kind === 'establecimiento' && scope.rbd === option.rbd}
                label={option.colegio}
                detail={`RBD ${option.rbd}`}
                onSelect={() =>
                  select({
                    kind: 'establecimiento',
                    rbd: option.rbd,
                    colegio: option.colegio,
                  })
                }
              />
            </li>
          ))}
        </ul>

        {/* The roster here is whatever the fixtures name. Saying so beats a
            list that looks complete at five entries when the real account has
            847 (CLAUDE.md §6.3). */}
        <p className="mt-1.5 border-t border-white/8 px-2 pt-2.5 font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.1em] text-white/25">
          Prototipo · {ESTABLECIMIENTOS.length} de {TOTAL_ESTABLECIMIENTOS} con datos de
          demostración
        </p>
      </div>
    </div>
  );
}

function ScopeOption({
  selected,
  label,
  detail,
  onSelect,
}: {
  selected: boolean;
  label: string;
  detail: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={selected ? 'true' : undefined}
      onClick={onSelect}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2.5 rounded-control px-2 py-2 text-left',
        'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-soft',
        selected ? 'bg-brand/25' : 'hover:bg-white/6',
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-semibold text-white/90">{label}</span>
        <span className="block truncate font-mono text-[10px] text-text-muted">{detail}</span>
      </span>
      {/* Selection is marked with a glyph, not only with the highlight —
          colour alone is never a state in this app (CLAUDE.md §6.5). */}
      {selected && <CheckIcon width="13" height="13" className="shrink-0 text-brand-bright" />}
    </button>
  );
}
