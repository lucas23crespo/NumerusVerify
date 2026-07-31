import type { Metadata } from 'next';
import { Bricolage_Grotesque, IBM_Plex_Mono, Sora } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// Self-hosted by next/font: no request to Google, no layout shift.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-bricolage',
});

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-sora',
});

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
    <html lang="es" className={`${bricolage.variable} ${sora.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
