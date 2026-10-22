'use client';

import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';
import { BrandMark, EyeIcon, EyeOffIcon, GoogleIcon, SparkleIcon } from './icons';

/**
 * The content of the hero panel beside the form.
 *
 * Deliberately NOT testimonials. The reference design puts customer quotes in
 * this slot; inventing quotes and headshots for a real client's sign-in screen
 * would be fabricating endorsements, so every string here is a statement taken
 * from the product's own inviolable rules (CLAUDE.md §2) — true by
 * construction.
 *
 * `headlineLead` is set in italic and `headlineRest` in regular, which is the
 * two-weight treatment the reference uses on its title.
 */
export type Hero = {
  headlineLead: string;
  headlineRest: string;
  subtitle: string;
  card: { title: string; text: string };
};

/** A form field's outline. Focus moves the border to the brand, not a ring, so
 * the control does not change size and shift the fields beneath it. */
const FieldShell = ({ children }: { children: ReactNode }) => (
  <div
    className={cn(
      'rounded-control border border-border bg-surface',
      'transition-colors focus-within:border-brand',
    )}
  >
    {children}
  </div>
);

export interface SignInPageProps {
  title?: ReactNode;
  description?: ReactNode;
  hero?: Hero;
  /** Runs on submit and on every alternative entry control. */
  onEnter?: () => void;
  /** Set while the exit animation plays, before the route changes. */
  leaving?: boolean;
}

export function SignInPage({
  title = 'Numerus Verify',
  description = 'Auditoría y conciliación de subvenciones escolares.',
  hero,
  onEnter,
  leaving = false,
}: SignInPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] w-full flex-col md:flex-row',
        'transition-[opacity,transform,filter] duration-[380ms] ease-out',
        leaving && 'scale-[0.985] opacity-0 blur-[6px]',
      )}
    >
      {/* Left: the form */}
      <section className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="animate-element flex items-center gap-2.5">
            <BrandMark id="mark-signin" width="30" height="30" aria-hidden="true" />
            <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-text-strong">
              Grupo Numerus
            </span>
          </div>

          <h1
            style={{ animationDelay: '100ms' }}
            className="animate-element mt-8 font-display text-[38px] leading-[1.1] font-semibold tracking-[-0.03em] text-text-strong"
          >
            {title}
          </h1>
          <p
            style={{ animationDelay: '180ms' }}
            className="animate-element mt-3 text-[14px] text-text-muted"
          >
            {description}
          </p>

          <form
            className="mt-8 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              onEnter?.();
            }}
          >
            <div style={{ animationDelay: '260ms' }} className="animate-element">
              <label htmlFor={emailId} className="text-[12.5px] font-medium text-text-muted">
                Correo electrónico
              </label>
              <div className="mt-1.5">
                <FieldShell>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nombre@gruponumerus.cl"
                    className="w-full rounded-control bg-transparent p-3.5 text-[13.5px] text-text placeholder:text-text-faint focus:outline-none"
                  />
                </FieldShell>
              </div>
            </div>

            <div style={{ animationDelay: '340ms' }} className="animate-element">
              <label htmlFor={passwordId} className="text-[12.5px] font-medium text-text-muted">
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <FieldShell>
                  <input
                    id={passwordId}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full rounded-control bg-transparent p-3.5 pr-12 text-[13.5px] text-text placeholder:text-text-faint focus:outline-none"
                  />
                </FieldShell>
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-3 flex cursor-pointer items-center rounded-micro text-text-muted transition-colors outline-none hover:text-text-strong "
                >
                  {showPassword ? (
                    <EyeOffIcon width="18" height="18" />
                  ) : (
                    <EyeIcon width="18" height="18" />
                  )}
                  <span className="sr-only">
                    {showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  </span>
                </button>
              </div>
            </div>

            <label
              style={{ animationDelay: '420ms' }}
              className="animate-element flex cursor-pointer items-center gap-2.5 text-[13px]"
            >
              <input
                type="checkbox"
                name="rememberMe"
                className="size-4 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-border bg-surface-hover transition-colors checked:border-brand checked:bg-brand  focus-visible:outline-none"
              />
              <span className="text-text">Mantener la sesión iniciada</span>
            </label>

            <button
              type="submit"
              style={{ animationDelay: '500ms' }}
              className="animate-element w-full cursor-pointer rounded-control bg-brand py-3.5 text-[14px] font-medium text-text-on-brand shadow-brand transition-colors hover:bg-brand-deep"
            >
              Entrar
            </button>
          </form>

          <div
            style={{ animationDelay: '580ms' }}
            className="animate-element relative my-6 flex items-center justify-center"
          >
            <span className="w-full border-t border-border" />
            <span className="absolute bg-canvas px-3 font-data text-[10.5px] tracking-[0.08em] text-text-muted uppercase">
              o continuar con
            </span>
          </div>

          <button
            type="button"
            onClick={onEnter}
            style={{ animationDelay: '640ms' }}
            className="animate-element flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-control border border-border py-3.5 text-[14px] font-medium text-text transition-colors outline-none hover:bg-surface-hover "
          >
            <GoogleIcon />
            Continuar con Google
          </button>

          {/* Every control above enters the same demo. Saying so is cheaper
              than a client believing the prototype checked a credential. */}
          <p
            style={{ animationDelay: '720ms' }}
            className="animate-element mt-6 rounded-control bg-state-pending-wash px-3.5 py-2.5 text-center font-data text-[10.5px] leading-relaxed tracking-[0.06em] text-state-pending-ink uppercase"
          >
            Prototipo · sin autenticación — cualquier acceso entra a la demo
          </p>

          {/* The two areas are separate products for separate people, so the
              way into the Consola is here, before choosing — never a switch
              inside the Portal's own menu (CEO review, 2026-10-19). */}
          <p
            style={{ animationDelay: '780ms' }}
            className="animate-element mt-4 text-center text-[14px] text-text-muted"
          >
            ¿Equipo Numerus?{' '}
            <a href="/consola" className="font-medium text-brand-ink hover:underline">
              Entrar a la Consola
            </a>
          </p>
        </div>
      </section>

      {/* Right: the lit sheet.

          This panel is BLACK ON BOTH THEMES, on purpose. It is a graphic, not a
          surface: the brand gradient from the palette sheet — black, deep blue,
          Vivid Blue, periwinkle — is the one place the brand is shown at full
          bleed, and it only works over a dark floor. That is why every string
          inside it is `text-white`/`text-white/xx` rather than a text token:
          those tokens invert with the theme, and inverted text here would be
          black-on-blue. This is the single exception to the "no raw white"
          rule, and it is exempt because the ground under it never changes. */}
      <section className="relative hidden flex-1 p-4 md:block">
        <div className="animate-slide-right absolute inset-4 overflow-hidden rounded-panel border border-border">
          {/*
            The sheet, in four layers.

            1. A ramp that stays near-black through the top 45% and only opens
               into blue below it. A ramp that brightens early is what makes a
               panel like this read as a flat wash of colour.
            2. Three blobs, each SMALLER than the panel and parked in its lower
               half, drifting on 14s / 18s / 23s. Sub-panel size is the point:
               an oversized blob only ever shows its middle, which is a flat
               field, and no amount of animation rescues that.
            3. A veil that pins the top back to black whatever the blobs do, so
               the headline always sits on a dark, high-contrast field.

            The periods share no small common multiple, so the composite never
            visibly repeats, and the reduced-motion block in globals.css stops
            all three.
          */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(179deg,#000000_0%,#050810_45%,#0a1f52_70%,#123a9e_88%,#1d4ed8_100%)]"
          />

          <div
            aria-hidden="true"
            className="absolute top-[46%] -left-[18%] h-[62%] w-[78%] animate-[drift-a_14s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgb(96_165_250/0.8),transparent_66%)] blur-[70px]"
          />
          <div
            aria-hidden="true"
            className="absolute top-[58%] -right-[14%] h-[58%] w-[70%] animate-[drift-b_18s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgb(37_99_235/0.85),transparent_64%)] blur-[80px]"
          />
          <div
            aria-hidden="true"
            className="absolute top-[70%] left-[16%] h-[52%] w-[64%] animate-[drift-c_23s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgb(56_189_248/0.45),transparent_62%)] blur-[75px]"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.95)_0%,rgb(0_0_0/0.72)_24%,rgb(0_0_0/0.28)_46%,transparent_62%)]"
          />

          {hero && (
            <div className="relative flex h-full flex-col items-center px-10 pt-16 pb-12">
              <h2
                style={{ animationDelay: '420ms' }}
                className="animate-element max-w-[16ch] text-center font-display text-[40px] leading-[1.12] font-semibold tracking-[-0.03em] text-white"
              >
                <em className="font-normal italic">{hero.headlineLead}</em> {hero.headlineRest}
              </h2>
              <p
                style={{ animationDelay: '540ms' }}
                className="animate-element mt-5 max-w-[38ch] text-center text-[14.5px] leading-relaxed text-white/70"
              >
                {hero.subtitle}
              </p>

              {/* The floating card. `hero-float` is deliberately gentle — a card
                  that visibly bobs pulls the eye off the form. */}
              <div
                style={{ animationDelay: '680ms' }}
                className="animate-element mt-auto w-full max-w-[26rem]"
              >
                <div
                  className={cn(
                    'relative overflow-hidden rounded-panel border border-white/14 p-7',
                    // Dark and fairly opaque: it sits on the brightest part of
                    // the sheet, and the body copy inside has to stay readable
                    // there. The one surviving frosted panel in the app — it
                    // has a gradient to frost, which no dashboard card does.
                    'bg-[rgb(0_0_20/0.55)] shadow-[0_30px_70px_-24px_rgb(0_0_0/0.85)]',
                    'backdrop-blur-[26px] backdrop-saturate-150',
                    'animate-[hero-float_9s_ease-in-out_infinite]',
                  )}
                >
                  {/* The sweep of light across the glass. */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 animate-[hero-sheen_11s_ease-in-out_infinite] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.1),transparent)]"
                  />
                  <SparkleIcon width="20" height="20" className="text-brand-tint" />
                  <h3 className="mt-6 text-[21px] leading-[1.25] font-semibold tracking-[-0.02em] text-white">
                    {hero.card.title}
                  </h3>
                  <p className="mt-3.5 text-[13.5px] leading-relaxed text-white/72">
                    {hero.card.text}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
