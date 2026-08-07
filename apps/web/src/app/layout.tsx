import type { Metadata } from 'next';
import { IBM_Plex_Mono, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// The primary family is Apple's San Francisco, taken from the system stack in
// globals.css rather than downloaded — see the note on `--font-display` there
// for why SF is never vendored into this repo.
//
// These two are the fallback for everything that is not an Apple device. They
// are self-hosted by next/font (no request to Google, no layout shift), and a
// browser only fetches a webfont it actually renders with, so a Mac or iPhone
// resolves SF first and downloads neither.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

// Plex Mono ships no variable axis: the weights have to be listed.
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: 'NumerusNexos',
  description: 'Auditoría y conciliación de subvenciones escolares',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
