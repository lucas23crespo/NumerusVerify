'use client';

import { type ReactNode, useId, useRef } from 'react';
import { colegiosOf, SOSTENEDORES, sostenedorById } from '@/lib/cartera';
import { cn } from '@/lib/cn';
import { colegioLabel, colegioScopeLabel, sostenedorScopeLabel } from '@/lib/tenant';
import { CheckIcon, ChevronUpDownIcon, SchoolIcon } from '../ui/icons';
import { useSidebar } from './sidebar-context';
import { useTenantScope } from './tenant-context';

/**
 * The context card at the top of the rail: which sostenedor and which colegio
 * every number on screen belongs to (CEO review, 2026-10-19).
 *
 *   · Portal — the sostenedor is fixed (name + RUT); the colegio is chosen
 *     among its own, or "Todos los colegios (n)".
 *   · Consola — the sostenedor is chosen within the role's cartera ("Toda mi
 *     cartera" by default), then the colegio within it.
 *
 * A user who cannot tell at a glance which colegio is on screen is one misread
 * away from filing a claim against the wrong RBD, so the card always states
 * the current scope in full — never a bare "Cambiar".
 */
export function ScopeSelector() {
  const { area, scope, setScope } = useTenantScope();
  const { collapsed, toggle } = useSidebar();
  const colegios = colegiosOf(scope.sostenedorId);
  const sostenedor = scope.sostenedorId ? sostenedorById(scope.sostenedorId) : undefined;

  if (collapsed) {
    // Nothing to choose from on a 68px rail; the tile states the scope in its
    // name and opens the rail where the full card lives.
    return (
      <button
        type="button"
        onClick={toggle}
        title={`${sostenedorScopeLabel(scope)} · ${colegioScopeLabel(scope, area)}`}
        className="mx-auto mb-4 grid size-11 cursor-pointer place-items-center rounded-[14px] border border-rail-raised-line bg-rail-raised text-brand-soft transition-colors hover:bg-rail-hover"
      >
        <SchoolIcon width="17" height="17" aria-hidden="true" />
        <span className="sr-only">
          Ámbito: {sostenedorScopeLabel(scope)}, {colegioScopeLabel(scope, area)}. Expandir
          navegación para cambiarlo.
        </span>
      </button>
    );
  }

  return (
    <div className="mx-0.5 mb-4 rounded-[14px] border border-rail-raised-line bg-rail-raised px-3 py-3">
      <p className="mb-2 text-[11.5px] tracking-[0.06em] text-rail-faint uppercase">
        {area === 'portal' ? 'Portal Cliente' : 'Consola Numerus Verify'}
      </p>

      {area === 'portal' ? (
        <div className="flex items-start gap-2">
          <SchoolIcon
            width="16"
            height="16"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand-soft"
          />
          <p className="min-w-0">
            <span className="block truncate text-[14.5px] font-medium text-rail-text">
              {sostenedor?.nombre}
            </span>
            <span className="block font-data text-[12px] text-rail-faint">
              RUT {sostenedor?.rut}
            </span>
          </p>
        </div>
      ) : (
        <ScopeMenu
          label="Sostenedor"
          value={sostenedorScopeLabel(scope)}
          detail={sostenedor ? `RUT ${sostenedor.rut}` : `${SOSTENEDORES.length} sostenedores`}
        >
          {(close) => (
            <>
              <Option
                selected={!scope.sostenedorId}
                label="Toda mi cartera"
                detail={`${SOSTENEDORES.length} sostenedores · ${colegiosOf(null).length} colegios`}
                onSelect={() => {
                  setScope({ sostenedorId: null, rbd: null });
                  close();
                }}
              />
              <MenuDivider label="Sostenedores" />
              {SOSTENEDORES.map((s) => (
                <Option
                  key={s.id}
                  selected={scope.sostenedorId === s.id}
                  label={s.nombre}
                  detail={`RUT ${s.rut} · ${colegiosOf(s.id).length} colegios`}
                  onSelect={() => {
                    setScope({ sostenedorId: s.id, rbd: null });
                    close();
                  }}
                />
              ))}
            </>
          )}
        </ScopeMenu>
      )}

      <div className="mt-2.5">
        <ScopeMenu
          label="Colegio"
          value={colegioScopeLabel(scope, area)}
          detail={scope.rbd ? 'Un colegio' : 'Vista agregada'}
        >
          {(close) => (
            <>
              <Option
                selected={!scope.rbd}
                label={
                  area === 'consola' && !scope.sostenedorId
                    ? `Toda mi cartera (${colegios.length})`
                    : `Todos los colegios (${colegios.length})`
                }
                detail="Vista agregada"
                onSelect={() => {
                  setScope({ ...scope, rbd: null });
                  close();
                }}
              />
              <MenuDivider label="RBD - Nombre colegio" />
              {colegios.map((col) => (
                <Option
                  key={col.rbd}
                  selected={scope.rbd === col.rbd}
                  label={colegioLabel(col)}
                  detail={`${col.comuna} · ${col.regimen === 'ficom' ? 'FICOM' : 'Gratuidad'}`}
                  onSelect={() => {
                    setScope({ ...scope, rbd: col.rbd });
                    close();
                  }}
                />
              ))}
            </>
          )}
        </ScopeMenu>
      </div>
    </div>
  );
}

/**
 * A trigger in the dark card plus a popover list.
 *
 * Built on the native Popover API (`popover` + `popovertarget`): light-dismiss,
 * Esc and top-layer stacking come from the platform, without a click-outside
 * listener or a z-index fight with the rail.
 */
function ScopeMenu({
  label,
  value,
  detail,
  children,
}: {
  label: string;
  value: string;
  detail: string;
  children: (close: () => void) => ReactNode;
}) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The popover sits in the top layer, positioned against the viewport, so it
  // is placed against the trigger as it opens.
  function position(event: { newState: string }) {
    if (event.newState !== 'open') return;
    const trigger = buttonRef.current?.getBoundingClientRect();
    const panel = popoverRef.current;
    if (!trigger || !panel) return;
    const maxTop = window.innerHeight - panel.offsetHeight - 12;
    panel.style.top = `${Math.max(12, Math.min(trigger.bottom + 6, maxTop))}px`;
    panel.style.left = `${trigger.left}px`;
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={popoverId}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2 rounded-[10px] border border-rail-line',
          'bg-rail px-2.5 py-2 text-left transition-colors hover:border-rail-faint',
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[10.5px] tracking-[0.06em] text-rail-faint uppercase">
            {label}
          </span>
          <span className="block truncate text-[13.5px] font-medium text-rail-text">{value}</span>
          <span className="sr-only">. {detail}. Cambiar.</span>
        </span>
        <ChevronUpDownIcon
          width="15"
          height="15"
          aria-hidden="true"
          className="shrink-0 text-rail-faint"
        />
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        onBeforeToggle={position}
        className={cn(
          'm-0 w-[300px] rounded-[16px] border border-border bg-surface-raised p-2 text-text shadow-float',
          'fixed top-[120px] left-[24px] max-h-[min(440px,80vh)] overflow-y-auto',
        )}
      >
        {children(() => popoverRef.current?.hidePopover())}
        <p className="mt-1.5 border-t border-border px-2 pt-2 text-[11px] text-text-faint">
          Prototipo · datos de demostración
        </p>
      </div>
    </>
  );
}

function MenuDivider({ label }: { label: string }) {
  return (
    <p className="mt-1.5 border-t border-border px-2 pt-2.5 pb-1 text-[10.5px] font-semibold tracking-[0.08em] text-text-faint uppercase">
      {label}
    </p>
  );
}

function Option({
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
        'flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors',
        selected ? 'bg-brand-wash' : 'hover:bg-surface-hover',
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium text-text-strong">{label}</span>
        <span className="block truncate text-[11.5px] text-text-muted">{detail}</span>
      </span>
      {/* Selection is marked with a glyph, not only the highlight (CLAUDE.md §6.5). */}
      {selected && <CheckIcon width="13" height="13" className="shrink-0 text-brand-ink" />}
    </button>
  );
}
