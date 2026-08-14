'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { MoonIcon, SunIcon } from '../ui/icons';

export type Theme = 'dark' | 'light';

/** The single key the theme lives under. Read by `THEME_SCRIPT` too — keep them in step. */
export const THEME_STORAGE_KEY = 'numerus-theme';

/**
 * Runs before first paint, inlined in `<head>`.
 *
 * Without it the page renders in the default theme for one frame and then
 * flips — a white flash on the way into a dark dashboard, which is the single
 * most visible bug a theme toggle can ship with. It has to be blocking and it
 * has to be inline: a module loaded normally arrives after the first paint,
 * and by then the flash has already happened.
 *
 * The `try` matters: `localStorage` throws outright in Safari's private mode
 * and under some embedded webviews, and an exception here would kill the
 * script before `<body>` exists.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`;

const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

/**
 * Holds the active theme and writes it to `<html data-theme>`.
 *
 * The DOM is the source of truth on the first render, not this state: the
 * script above has already set the attribute by the time React hydrates, so
 * the provider adopts what it finds instead of guessing. Guessing is what
 * produces a hydration mismatch — the server cannot know what is in the
 * visitor's `localStorage`, so it must not try.
 *
 * That is also why the initial state is `'dark'` and corrected in an effect
 * rather than read from `localStorage` in the initialiser: the initialiser
 * runs on the server too.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    // `dataset` is an index signature, so `noPropertyAccessFromIndexSignature`
    // in tsconfig.base.json requires bracket access here.
    const current = document.documentElement.dataset['theme'];
    if (current === 'light' || current === 'dark') setTheme(current);
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset['theme'] = next;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // A visitor who has blocked storage still gets the theme for this
        // session; they just do not get it remembered. Not worth an error.
      }
      return next;
    });
  }, []);

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de <ThemeProvider>');
  return ctx;
}

/**
 * The sun/moon switch in the topbar.
 *
 * It states the theme it will switch TO, not the one you are in — a toggle
 * that shows its current state is ambiguous about what the click does. So on
 * dark it shows a sun ("go light"), and the label says as much.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const label = theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';

  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      aria-pressed={theme === 'light'}
      className={cn(
        'grid size-9 shrink-0 cursor-pointer place-items-center rounded-control',
        'text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong',
        className,
      )}
    >
      {theme === 'dark' ? (
        <SunIcon width="17" height="17" aria-hidden="true" />
      ) : (
        <MoonIcon width="17" height="17" aria-hidden="true" />
      )}
    </button>
  );
}
