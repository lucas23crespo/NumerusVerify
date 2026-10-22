import type { Metadata } from 'next';
import { SettingsPage } from '@/components/shell/settings-page';
import { NotDesignedYet } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Usuarios y roles — Numerus Verify' };

export default function UsuariosPage() {
  return (
    <SettingsPage
      title="Usuarios y roles"
      subtitle="Quién de tu equipo accede al portal y con qué permisos."
    >
      <NotDesignedYet
        title="Usuarios y roles"
        what="Quién de tu equipo accede al portal y con qué permisos."
      />
    </SettingsPage>
  );
}
