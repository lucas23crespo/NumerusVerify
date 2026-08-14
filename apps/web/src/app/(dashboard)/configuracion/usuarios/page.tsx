import type { Metadata } from 'next';
import { SettingsPage } from '@/components/shell/settings-page';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Usuarios y roles — Numerus Verify' };

export default function UsuariosPage() {
  return (
    <SettingsPage
      title="Usuarios y roles"
      subtitle="Quién accede a qué. El rol Auditor es el único que puede aprobar una conciliación."
    >
      <NotDesignedYet
        title="Usuarios y roles"
        what="Quién accede a qué. El rol Auditor es el único que puede aprobar una conciliación."
      />
    </SettingsPage>
  );
}
