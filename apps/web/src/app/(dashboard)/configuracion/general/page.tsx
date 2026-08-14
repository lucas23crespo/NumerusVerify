import type { Metadata } from 'next';
import { SettingsPage } from '@/components/shell/settings-page';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'General — Numerus Verify' };

export default function GeneralPage() {
  return (
    <SettingsPage
      title="General"
      subtitle="Preferencias de la cuenta, periodo por defecto y unidad de presentación."
    >
      <NotDesignedYet
        title="General"
        what="Preferencias de la cuenta, periodo por defecto y unidad de presentación."
      />
    </SettingsPage>
  );
}
