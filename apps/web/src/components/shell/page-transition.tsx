'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Replays a short staggered entrance whenever the route changes.
 *
 * `key={pathname}` is the whole trick: it makes React discard and remount the
 * subtree per navigation, so the CSS animation restarts. Without it the
 * entrance plays once on first load and every later route change lands with a
 * hard cut.
 *
 * Why bother: this shell keeps the sidebar and swaps only the main column, and
 * an instant swap gives no signal that anything happened. 380ms of rise tells
 * the eye where the new content came from. It stays under half a second so it
 * never becomes something to sit through, and the `prefers-reduced-motion`
 * block in globals.css removes it outright.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      className={
        // `backwards` holds the from-state during the delay, so a staggered
        // child does not flash at full opacity before its turn.
        'animate-none [&>*]:animate-[rise-in_380ms_ease-out_backwards] ' +
        '[&>*:nth-child(2)]:[animation-delay:50ms] ' +
        '[&>*:nth-child(3)]:[animation-delay:100ms] ' +
        '[&>*:nth-child(4)]:[animation-delay:150ms] ' +
        '[&>*:nth-child(n+5)]:[animation-delay:200ms]'
      }
    >
      {children}
    </div>
  );
}
