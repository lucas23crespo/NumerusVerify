import Link from 'next/link';
import { cn } from '@/lib/cn';
import { BrandMark } from '../ui/icons';

/**
 * The wordmark of the approved home: the blue tile, "numerus" and a spaced
 * "VERIFY" beneath it.
 *
 * Kept as the mockup draws it on purpose (decision of 2026-10-22). The CEO's
 * review asks for "Verify by numerus" built from id&D's original vector; when
 * that SVG arrives it replaces this one file, and nothing else moves.
 */
export function Logo({ href, compact = false }: { href: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="Numerus Verify, inicio"
      className={cn('flex min-w-0 items-center gap-2.5', compact ? 'flex-none' : 'flex-1')}
    >
      <BrandMark
        width="34"
        height="34"
        className="shrink-0 rounded-[10px] shadow-[0_4px_14px_#2057ed55]"
      />
      {!compact && (
        <span className="text-[19px] leading-tight font-semibold tracking-[-0.6px] text-rail-text">
          numerus
          <small className="mt-px block text-[11px] font-normal tracking-[2.5px] text-[#aab6cf]">
            VERIFY
          </small>
        </span>
      )}
    </Link>
  );
}
