'use client';

import Link from 'next/link';
import { useId, useRef } from 'react';
import { BrandMark, CheckIcon, ChevronUpDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

/**
 * The two areas of the product, as data.
 *
 * `home` is where the switcher lands you — the area's own front door, not
 * wherever you happened to be. Switching from `/consola/normativo/factores` to
 * the Portal has no meaningful counterpart screen to preserve, and guessing at
 * one is how you end up on a 404.
 */
export const AREAS = [
  {
    id: 'portal',
    label: 'Portal Cliente',
    note: 'Vista del sostenedor',
    badge: 'Portal cliente',
    home: '/dashboard',
    /** Tints the sub-label under the wordmark, so the two areas never look alike. */
    badgeClass: 'text-brand-ink',
  },
  {
    id: 'consola',
    label: 'Consola interna',
    note: 'Equipo Numerus · Administrador',
    badge: 'Consola interna',
    home: '/consola',
    badgeClass: 'text-state-warning-ink',
  },
] as const;

export type AreaId = (typeof AREAS)[number]['id'];

/**
 * The brand block at the top of both sidebars, doubling as the area switcher.
 *
 * Top-left is where an app switcher lives, and this is the app's statement of
 * *which product you are in* — the same reasoning that puts the tenant switcher
 * (*what you are looking at*) directly underneath it in the Portal. Three
 * questions, three controls, stacked in order of scope: which area, which
 * sostenedor, who am I.
 *
 * Built on the native Popover API, like `TenantSwitcher`: light-dismiss, Esc
 * and top-layer stacking without a click-outside listener or a z-index fight.
 *
 * Collapsed, it becomes the mark alone and the popover still works — the rail
 * must never be a dead end you cannot switch out of.
 */
export function AreaSwitcher({ area, collapsed = false }: { area: AreaId; collapsed?: boolean }) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const current = AREAS.find((entry) => entry.id === area) ?? AREAS[0];

  /**
   * A popover lives in the top layer, so it is positioned against the viewport
   * rather than this container. Measuring the trigger as it opens keeps the two
   * attached; CSS anchor positioning replaces this once Safari ships it.
   */
  function positionPanel(event: { newState: string }) {
    if (event.newState !== 'open') return;
    const trigger = buttonRef.current?.getBoundingClientRect();
    const panel = popoverRef.current;
    if (!trigger || !panel) return;
    panel.style.top = `${trigger.bottom + 6}px`;
    panel.style.left = `${trigger.left}px`;
  }

  return (
    <div className={cn('relative', collapsed ? 'mb-2' : 'mb-4')}>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={popoverId}
        title={collapsed ? `Numerus Verify — ${current.label}` : undefined}
        className={cn(
          'flex w-full cursor-pointer items-center rounded-control text-left transition-colors',
          'hover:bg-surface-hover',
          // The row holds the mark, the wordmark, a chevron AND the collapse
          // toggle in 228px. These values keep "Numerus Verify" on one line,
          // un-truncated, at the 252px rail width.
          collapsed ? 'justify-center p-1.5' : 'gap-2.5 px-1.5 py-1.5',
        )}
      >
        <BrandMark
          id={`mark-${area}`}
          width="30"
          height="30"
          aria-hidden="true"
          className="shrink-0"
        />
        {collapsed ? (
          <span className="sr-only">Cambiar de área. Actual: {current.label}</span>
        ) : (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[14.5px] leading-[1.15] font-semibold tracking-[-0.01em] text-text-strong">
                Numerus Verify
              </span>
              <span
                className={cn(
                  'block truncate font-mono text-[9px] tracking-[0.14em] uppercase',
                  current.badgeClass,
                )}
              >
                {current.badge}
              </span>
            </span>
            <ChevronUpDownIcon
              width="13"
              height="13"
              aria-hidden="true"
              className="shrink-0 text-text-faint"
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
          'm-0 w-[256px] rounded-card border border-border p-2',
          'bg-surface-raised text-text shadow-float',
          // `positionPanel` overwrites these as it opens; they are the resting
          // position if the measurement ever fails.
          'fixed top-[70px] left-[14px]',
        )}
      >
        <p className="px-2 py-1.5 text-[9.5px] font-semibold tracking-[0.14em] text-text-faint uppercase">
          Cambiar de área
        </p>

        {AREAS.map((entry) => {
          const active = entry.id === area;
          return (
            <Link
              key={entry.id}
              href={entry.home}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-control px-2 py-2 transition-colors',
                active ? 'bg-brand-wash' : 'hover:bg-surface-hover',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-text-strong">
                  {entry.label}
                </span>
                <span className="block truncate text-[10.5px] text-text-muted">{entry.note}</span>
              </span>
              {/* Selection is marked with a glyph, not only with the highlight —
                  colour alone is never a state in this app. */}
              {active && <CheckIcon width="13" height="13" className="shrink-0 text-brand-ink" />}
            </Link>
          );
        })}

        {/* Until there is auth, anyone can open either area. Saying so beats a
            switcher that implies a permission check has happened. */}
        <p className="mt-1.5 border-t border-border px-2 pt-2.5 font-mono text-[9.5px] leading-relaxed tracking-[0.08em] text-text-faint uppercase">
          Prototipo · sin control de acceso
        </p>
      </div>
    </div>
  );
}
