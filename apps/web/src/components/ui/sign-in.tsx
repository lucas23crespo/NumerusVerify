'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';
import {
  ArrowUpRightIcon,
  BrandMark,
  ChainIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  LayersIcon,
  ShieldIcon,
} from './icons';

/**
 * The content of the hero panel beside the form.
 *
 * Deliberately NOT testimonials. Inventing quotes and headshots for a real
 * client's sign-in screen would be fabricating endorsements, so every string
 * here is a statement taken from the product's own inviolable rules
 * (CLAUDE.md §2) — true by construction.
 */
export type Hero = {
  headlineLead: string;
  headlineRest: string;
  subtitle: string;
  card: { title: string; text: string };
};

/** Three guarantees from CLAUDE.md §2, shown as chips on the hero. */
const GUARANTEES = [
  { icon: ChainIcon, label: 'Cadena de cálculo completa' },
  { icon: LayersIcon, label: 'Snapshot inmutable con hash' },
  { icon: ShieldIcon, label: 'Aprobación humana registrada' },
] as const;

/** Decorative bar heights for the hero, in % — a shape, not data. */
const BARS = [52, 58, 63, 67, 72, 80] as const;

const INPUT =
  'min-h-12 w-full rounded-[12px] border border-border bg-surface px-3.5 text-[15px] text-text ' +
  'transition-colors placeholder:text-text-faint focus:border-brand focus:outline-none';

export interface SignInPageProps {
  title?: ReactNode;
  description?: ReactNode;
  hero?: Hero;
  /** Runs on submit and on every alternative entry control. */
  onEnter?: () => void;
  /** Set while the exit animation plays, before the route changes. */
  leaving?: boolean;
}

/**
 * Sign-in, in the language of the approved home: the rail's wordmark, the
 * home's heading, capsule controls, and the hero card's blue gradient as the
 * panel beside the form.
 */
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
      <section className="flex flex-1 items-center justify-center px-6 py-10 md:px-10">
        <div className="w-full max-w-[420px]">
          <div className="animate-element flex items-center gap-2.5">
            <BrandMark
              width="38"
              height="38"
              className="shrink-0 rounded-[12px] shadow-[0_4px_14px_#2057ed55]"
            />
            <span className="text-[20px] leading-tight font-semibold tracking-[-0.6px] text-text-strong">
              numerus
              <small className="mt-px block text-[11px] font-normal tracking-[2.5px] text-text-muted">
                VERIFY
              </small>
            </span>
          </div>

          <p
            style={{ animationDelay: '80ms' }}
            className="animate-element mt-12 text-[13px] font-semibold tracking-[1.6px] text-brand-ink uppercase"
          >
            Inteligencia financiera
          </p>
          <h1
            style={{ animationDelay: '120ms' }}
            className="animate-element mt-2 text-[34px] leading-tight font-medium tracking-[-1.15px] text-text-strong"
          >
            {title}
          </h1>
          <p
            style={{ animationDelay: '180ms' }}
            className="animate-element mt-[7px] text-[15px] text-text-muted"
          >
            {description}
          </p>

          <form
            className="mt-8 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              onEnter?.();
            }}
          >
            <div style={{ animationDelay: '260ms' }} className="animate-element">
              <label htmlFor={emailId} className="mb-2 block text-[14px] font-medium text-text">
                Correo electrónico
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@gruponumerus.cl"
                className={INPUT}
              />
            </div>

            <div style={{ animationDelay: '320ms' }} className="animate-element">
              <label htmlFor={passwordId} className="mb-2 block text-[14px] font-medium text-text">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={cn(INPUT, 'pr-12')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-text-muted transition-colors hover:text-text-strong"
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
              style={{ animationDelay: '380ms' }}
              className="animate-element flex cursor-pointer items-center gap-2.5 text-[14px] text-text"
            >
              <input
                type="checkbox"
                name="rememberMe"
                className="size-[18px] shrink-0 cursor-pointer appearance-none rounded-[6px] border border-border-strong bg-surface transition-colors checked:border-brand checked:bg-brand"
              />
              Mantener la sesión iniciada
            </label>

            <button
              type="submit"
              style={{ animationDelay: '440ms' }}
              className="animate-element min-h-12 w-full cursor-pointer rounded-[24px] border border-brand bg-brand text-[15px] font-medium text-white shadow-[inset_0_1px_0_#ffffff30,0_6px_16px_#2057ed30] transition-colors hover:bg-brand-deep"
            >
              Entrar
            </button>
          </form>

          <div
            style={{ animationDelay: '500ms' }}
            className="animate-element my-6 flex items-center gap-3 text-[13px] text-text-muted"
          >
            <span className="h-px flex-1 bg-border" />o continúa con
            <span className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={onEnter}
            style={{ animationDelay: '560ms' }}
            className="animate-element flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[24px] border border-border bg-surface text-[15px] font-medium text-text transition-colors hover:bg-surface-hover"
          >
            <GoogleIcon />
            Continuar con Google
          </button>

          {/* Every control above enters the same demo. Saying so is cheaper
              than a client believing the prototype checked a credential. */}
          <p
            style={{ animationDelay: '620ms' }}
            className="animate-element mt-6 flex items-center justify-center gap-2 text-center text-[13px] text-text-muted"
          >
            <span aria-hidden="true" className="size-[5px] shrink-0 rounded-full bg-brand-soft" />
            Prototipo · sin autenticación — cualquier acceso entra a la demo
          </p>

          {/* The two areas are separate products for separate people, so the
              way into the Consola is here, before choosing — never a switch
              inside the Portal's own menu (CEO review, 2026-10-19). */}
          <Link
            href="/consola"
            style={{ animationDelay: '680ms' }}
            className="animate-element mt-6 flex items-center justify-between gap-3 rounded-[16px] border border-border bg-surface px-4 py-3.5 shadow-raise transition-colors hover:border-brand"
          >
            <span>
              <span className="block text-[12px] font-semibold tracking-[1.4px] text-text-muted uppercase">
                Equipo Numerus
              </span>
              <span className="block text-[15px] font-medium text-text-strong">
                Entrar a la Consola
              </span>
            </span>
            <ArrowUpRightIcon
              width="18"
              height="18"
              aria-hidden="true"
              className="text-brand-ink"
            />
          </Link>
        </div>
      </section>

      {/* Right: the hero card of the approved home, at full height.

          A graphic on a fixed blue gradient, identical in both themes — which
          is why the text inside uses raw white rather than text tokens: those
          invert with the theme, and inverted text here would be dark-on-blue.
          This is the documented exception to the "no raw white" rule. */}
      <section className="relative hidden flex-1 p-3.5 md:block">
        <div
          className={cn(
            'animate-slide-right absolute inset-3.5 overflow-hidden rounded-[24px]',
            'border border-[#6f8fff66] shadow-[0_16px_40px_#2057ed2e]',
            'bg-[radial-gradient(ellipse_at_100%_105%,#8b7dff_0%,transparent_45%),radial-gradient(ellipse_at_82%_-5%,#4f8dff_0%,transparent_50%),linear-gradient(130deg,#0a2275_0%,#2057ed_52%,#4a3fe6_100%)]',
          )}
        >
          {/* The faint grid of the hero, fading in from the left. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(#ffffff26_1px,transparent_1px),linear-gradient(90deg,#ffffff26_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(90deg,transparent_10%,#000)]"
          />

          {hero && (
            <div className="relative flex h-full flex-col px-12 pt-14 pb-10 text-white">
              <h2
                style={{ animationDelay: '380ms' }}
                className="animate-element max-w-[15ch] text-[44px] leading-[1.08] font-medium tracking-[-1.6px]"
              >
                {hero.headlineLead} {hero.headlineRest}
              </h2>
              <p
                style={{ animationDelay: '460ms' }}
                className="animate-element mt-5 max-w-[44ch] text-[16px] leading-relaxed text-[#d3defc]"
              >
                {hero.subtitle}
              </p>

              <ul
                style={{ animationDelay: '540ms' }}
                className="animate-element mt-7 flex flex-wrap gap-2"
              >
                {GUARANTEES.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 rounded-[14px] border border-[#ffffff1f] bg-[#ffffff12] px-3 py-2 text-[14px]"
                  >
                    <Icon width="15" height="15" aria-hidden="true" className="text-[#8edcff]" />
                    {label}
                  </li>
                ))}
              </ul>

              {/* The stacked bars of the hero, as an ornament: no axis, no
                  figures — a picture of the product, not a claim about data. */}
              <div
                aria-hidden="true"
                className="mt-10 flex min-h-[160px] max-h-[320px] flex-1 items-end gap-4 px-1 pb-6"
              >
                {BARS.map((height, index) => (
                  <span
                    key={height}
                    className={cn(
                      'flex flex-1 flex-col overflow-hidden rounded-[8px]',
                      index === BARS.length - 1 ? 'opacity-100' : 'opacity-60',
                    )}
                    style={{ height: `${height}%` }}
                  >
                    <span className="flex-[1.2] bg-[#9ff0c9]" />
                    <span className="mt-0.5 flex-[1.4] bg-[#c7acff]" />
                    <span className="mt-0.5 flex-[2.4] bg-[#8edcff]" />
                    <span className="mt-0.5 flex-[5] bg-white" />
                  </span>
                ))}
              </div>

              <div
                style={{ animationDelay: '620ms' }}
                className="animate-element rounded-[18px] border border-[#ffffff26] bg-[#0a1a55]/45 p-6 backdrop-blur-md"
              >
                <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[1.4px] text-[#d3defc] uppercase">
                  <ShieldIcon width="15" height="15" aria-hidden="true" />
                  {hero.card.title}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#e6ecff]">{hero.card.text}</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
