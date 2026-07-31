import type { Metadata } from 'next';
import Link from 'next/link';
import { SettingsPage } from '@/components/shell/settings-page';
import { Card } from '@/components/ui/card';
import { ArrowRightIcon, CardIcon, CheckIcon, DocumentIcon, SyncIcon } from '@/components/ui/icons';

export const metadata: Metadata = { title: 'Integraciones — NumerusNexos' };

/**
 * The sub-navigation has an "Integraciones" entry but the mockups only draw
 * the three detail screens, never an index. This is that index: pure
 * navigation, so it invents no data — it lists the three integrations the
 * mockups do define and links to them.
 */
const INTEGRATIONS = [
  {
    href: '/configuracion/integraciones/sige',
    name: 'SIGE — MINEDUC',
    description:
      'Valida órdenes de pago cruzando matrícula y asistencia oficial contra el cálculo propio.',
    accent: ['#E8935C', '#E8A63D'] as const,
    Icon: DocumentIcon,
  },
  {
    href: '/configuracion/integraciones/elev',
    name: 'Elev Educación',
    description: 'Trae la asistencia diaria de alumnos hacia el motor de promedios.',
    accent: ['#1E3FD4', '#7FA3E8'] as const,
    Icon: SyncIcon,
  },
  {
    href: '/configuracion/integraciones/finanzas',
    name: 'Numerus Finanzas',
    description: 'Sincroniza liquidaciones, plan de cuentas y conciliaciones aprobadas.',
    accent: ['#6B4E9E', '#9678C9'] as const,
    Icon: CardIcon,
  },
];

export default function IntegracionesPage() {
  return (
    <SettingsPage
      title="Integraciones"
      subtitle="Sistemas conectados a NumerusNexos y el estado de cada conexión"
    >
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {INTEGRATIONS.map((integration) => (
          <li key={integration.href}>
            <Link
              href={integration.href}
              className="block h-full rounded-card outline-none focus-visible:ring-2 focus-visible:ring-brand-soft"
            >
              <Card className="flex h-full flex-col gap-3 p-6 transition-colors hover:border-brand-soft/30">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-control text-white"
                  style={{
                    background: `linear-gradient(135deg, ${integration.accent[0]}, ${integration.accent[1]})`,
                  }}
                >
                  <integration.Icon width="20" height="20" />
                </span>
                <h2 className="font-display text-base font-semibold text-text-strong">
                  {integration.name}
                </h2>
                <p className="flex-1 text-[12.5px] leading-relaxed text-text-muted">
                  {integration.description}
                </p>
                <p className="flex items-center justify-between gap-3 border-t border-white/6 pt-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-state-ok-text">
                    <CheckIcon width="11" height="11" />
                    Conectado
                  </span>
                  <ArrowRightIcon width="15" height="15" className="text-text-muted" />
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </SettingsPage>
  );
}
