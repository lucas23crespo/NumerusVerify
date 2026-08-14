import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { THEME_SCRIPT, ThemeProvider } from '@/components/shell/theme';
import './globals.css';

// Inter carries every text role; JetBrains Mono carries every datum. Both are
// self-hosted by next/font — no request to Google at runtime, no layout shift,
// and both are freely licensed for web use.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-ui-face',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono-face',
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
    <html
      lang="es"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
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
