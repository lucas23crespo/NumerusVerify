import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

/** Routes from the previous navigation, kept alive so old links still work. */
const LEGACY_ROUTES: Record<string, string> = {
  '/dashboard': '/resumen',
  '/colegios': '/resumen',
  '/carga-asistencia': '/asistencia',
  '/proyecciones': '/asistencia/proyeccion',
  '/auditorias': '/verify-mineduc',
  '/discrepancias': '/verify-mineduc',
  '/sep': '/financiamiento/sep',
  '/pie': '/financiamiento/pie',
  '/ficom': '/financiamiento/ficom',
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    // Pin the workspace root: Next otherwise walks up and finds unrelated
    // lockfiles above the repo.
    root: fileURLToPath(new URL('../..', import.meta.url)),
  },
  poweredByHeader: false,
  redirects: async () =>
    Object.entries(LEGACY_ROUTES).map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    })),
};

export default nextConfig;
