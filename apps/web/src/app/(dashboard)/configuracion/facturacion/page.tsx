import type { Metadata } from 'next';
import { SettingsPage } from '@/components/shell/settings-page';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Facturación — Numerus Verify' };

export default function FacturacionPage() {
  return (
    <SettingsPage
      title="Facturación"
      subtitle="Plan contratado, consumo y datos de facturación de Grupo Numerus."
    >
      <NotDesignedYet
        title="Facturación"
        what="Plan contratado, consumo y datos de facturación de Grupo Numerus."
      />
    </SettingsPage>
  );
}
