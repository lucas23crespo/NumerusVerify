import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { THEME_SCRIPT, ThemeProvider } from '@/components/shell/theme';
import './globals.css';

// ONE webfont for the entire product. DM Sans, the face of the approved home,
// carries every text role AND every datum — the datum role is separated by
// tabular figures, weight and tracking, not by a second family. Self-hosted by next/font: no request to Google at
// runtime, no layout shift. Real code (`code`, `pre`) uses the platform's own
// monospace, which costs zero bytes. Do not add a second family here without
// re-reading the typography contract in `globals.css`.
const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-ui-face',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Numerus Verify',
  description: 'Auditoría y conciliación de subvenciones escolares',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // `suppressHydrationWarning` is scoped to this one element on purpose: the
    // pre-paint script below mutates `data-theme` on it, so the server markup
    // and the hydrated DOM legitimately differ here and nowhere else.
    <html lang="es" data-theme="light" suppressHydrationWarning className={`${dmSans.variable}`}>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a blocking
            inline script is the only way to set the theme before first paint;
            the content is a build-time constant with no interpolated input. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
