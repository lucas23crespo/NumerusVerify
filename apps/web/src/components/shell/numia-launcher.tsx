'use client';

import { useId, useRef } from 'react';
import { NumiaIcon, NumiaMark } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

/**
 * NUMIA — the assistant, launched from the topbar.
 *
 * The mockups put this in the sidebar as a permanent card. It moved up here for
 * two reasons: the card cost ~90px of rail height on every screen to say the
 * same three words, and the rail collapses, which would have left the assistant
 * with no entry point at all in the narrow state.
 *
 * Built on the native Popover API, like `AreaSwitcher` and `TenantSwitcher`:
 * light-dismiss, Esc and top-layer stacking without a click-outside listener or
 * a z-index fight. Three popovers in this app, one mechanism.
 *
 * Violet, not the product blue. NUMIA is a distinct assistant inside Numerus
 * Verify rather than a Verify feature, and the mockups give it its own violet
 * identity — using the brand blue would flatten it into just another control.
 */
export function NumiaLauncher() {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /**
   * A popover lives in the top layer, so it is positioned against the viewport
   * rather than this container. Measuring the trigger as it opens keeps the two
   * attached; CSS anchor positioning replaces this once Safari ships it.
   *
   * Anchored by its RIGHT edge, unlike the sidebar popovers. Two reasons: this
   * trigger sits near the right of the window, so a panel hung from its left
   * corner runs off-screen — and anchoring right means never needing the
   * panel's own width. `beforetoggle` fires before the popover is shown, so
   * `offsetWidth` is still 0 at this point; a `trigger.right - offsetWidth`
   * calculation silently resolves to `trigger.right` and throws the panel off
   * the edge, which is exactly what it did on the first attempt.
   */
  function positionPanel(event: { newState: string }) {
    if (event.newState !== 'open') return;
    const trigger = buttonRef.current?.getBoundingClientRect();
    const panel = popoverRef.current;
    if (!trigger || !panel) return;
    panel.style.top = `${trigger.bottom + 8}px`;
    panel.style.left = 'auto';
    panel.style.right = `${Math.max(12, window.innerWidth - trigger.right)}px`;
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={popoverId}
        title="NUMIA — Asistente de Inteligencia Financiera Educacional"
        aria-label="NUMIA — Asistente de Inteligencia Financiera Educacional"
        className={cn(
          'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-control',
          // Violet at rest, not muted grey like its neighbours: this is the one
          // control in the cluster that opens something rather than toggling a
          // setting, and it should be findable without hunting.
          'text-[var(--color-series-5)] transition-colors',
          'hover:bg-[color-mix(in_srgb,var(--color-series-5)_14%,transparent)]',
        )}
      >
        <NumiaIcon width="18" height="18" aria-hidden="true" />
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        onBeforeToggle={positionPanel}
        className={cn(
          'm-0 w-[272px] overflow-hidden rounded-card border border-border p-0',
          'bg-surface-raised text-text shadow-float',
          // `positionPanel` overwrites these as it opens; they are the resting
          // position if the measurement ever fails.
          'fixed top-[64px] right-4 left-auto',
        )}
      >
        {/* The one place NUMIA's own colour gets any area. A wash rather than a
            solid fill, so the panel still reads as part of this app's surface
            system and not as a foreign card dropped onto it. */}
        <div className="flex items-center gap-2.5 border-b border-border bg-[color-mix(in_srgb,var(--color-series-5)_10%,transparent)] px-4 py-3.5">
          <NumiaMark id="numia-launcher" width="34" height="34" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block font-display text-[14px] leading-tight font-semibold tracking-[0.02em] text-text-strong">
              NUMIA
            </span>
            <span className="block font-mono text-[9px] tracking-[0.12em] text-[var(--color-series-5)] uppercase">
              Asistente IA
            </span>
          </span>
        </div>

        <div className="px-4 py-3.5">
          <p className="text-[12.5px] leading-relaxed text-text-muted">
            Asistente de Inteligencia Financiera Educacional
          </p>

          <button
            type="button"
            className={cn(
              'mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-control',
              'px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90',
              'bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#3B82F6)]',
            )}
          >
            <NumiaIcon width="15" height="15" aria-hidden="true" />
            Abrir NUMIA
          </button>

          {/* NUMIA is not wired to anything yet. Saying so beats a button that
              opens nothing and makes the whole demo feel broken. */}
          <p className="mt-2.5 text-center font-mono text-[9.5px] tracking-[0.06em] text-text-faint uppercase">
            Prototipo · asistente no conectado
          </p>
        </div>
      </div>
    </>
  );
}
