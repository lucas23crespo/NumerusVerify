import type { Metadata } from 'next';
import { SaveBar, SettingRow, SettingsPage } from '@/components/shell/settings-page';
import { ActivityList } from '@/components/ui/activity-list';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { Select } from '@/components/ui/form';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { ACCESS_LOG, ACTIVE_SESSIONS } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Seguridad — Numerus Verify' };

const SESSION_DOT = {
  ok: 'bg-state-ok shadow-[0_0_6px_var(--color-state-ok)]',
  warning: 'bg-state-warning shadow-[0_0_6px_var(--color-state-warning)]',
  neutral: 'bg-surface-hover',
} as const;

export default function SeguridadPage() {
  return (
    <SettingsPage
      title="Seguridad"
      subtitle="Autenticación, sesiones activas y registro de accesos al sistema"
    >
      <Panel
        title="Autenticación"
        subtitle="Protege el acceso a datos financieros de los 850 colegios"
      >
        <div className="mt-2">
          <SettingRow
            label="Verificación en dos pasos (2FA)"
            hint="Obligatoria para roles Administrador y Auditor"
            control={<Toggle label="Verificación en dos pasos" defaultOn showStatus />}
          />
          <div className="flex items-center justify-between gap-6 border-b border-border py-4">
            <label htmlFor="twofa-method" className="text-[13.5px] font-semibold text-text-strong">
              Método de 2FA
            </label>
            <Select
              id="twofa-method"
              className="max-w-[320px]"
              defaultValue="App autenticadora (TOTP)"
            >
              <option>App autenticadora (TOTP)</option>
              <option>SMS</option>
              <option>Correo electrónico</option>
            </Select>
          </div>
          <SettingRow
            label="Expiración de sesión"
            hint="Cierre automático por inactividad"
            control={
              <Segmented
                label="Expiración de sesión"
                options={['30 min', '2 horas', '8 horas']}
                defaultValue="2 horas"
              />
            }
          />
          <SettingRow
            label="Restricción por IP"
            hint="Solo permite acceso desde red corporativa Numerus"
            control={<Toggle label="Restricción por IP" defaultOn={false} showStatus />}
          />
        </div>
      </Panel>

      <Panel title="Sesiones activas" subtitle="Dispositivos con acceso vigente a tu cuenta">
        <div className="mt-2">
          <Table caption="Sesiones con acceso vigente: dispositivo, ubicación y última actividad.">
            <thead>
              <tr>
                <Th>Dispositivo</Th>
                <Th>Ubicación</Th>
                <Th>Última actividad</Th>
                <Th>Acción</Th>
              </tr>
            </thead>
            <tbody>
              {ACTIVE_SESSIONS.map((session) => (
                <Tr key={session.dispositivo}>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`size-[7px] shrink-0 rounded-full ${SESSION_DOT[session.tone]}`}
                      />
                      <span>
                        <span className="block font-bold text-text-strong">
                          {session.dispositivo}
                        </span>
                        {session.nota && (
                          <span className="mt-0.5 block font-data text-[11px] text-text-muted">
                            {session.nota}
                          </span>
                        )}
                      </span>
                    </span>
                  </Td>
                  <Td className="text-text-muted">{session.ubicacion}</Td>
                  <Td
                    numeric
                    className={`text-left ${
                      session.tone === 'warning' ? 'text-state-pending' : 'text-text-muted'
                    }`}
                  >
                    {session.actividad}
                  </Td>
                  <Td>
                    {session.current ? (
                      <span className="text-text-muted">—</span>
                    ) : (
                      <Button
                        className="border-state-error/40 bg-state-error-wash px-3 py-1.5 text-[11px] text-state-error-ink hover:bg-state-error-wash"
                        aria-label={`Cerrar sesión en ${session.dispositivo}`}
                      >
                        Cerrar sesión
                      </Button>
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Panel>

      <Panel
        title="Registro de accesos"
        subtitle="Últimos eventos de seguridad en tu cuenta"
        action={<Button>Exportar log</Button>}
      >
        <ActivityList entries={ACCESS_LOG} />
      </Panel>

      <SaveBar>
        <Button>Cancelar</Button>
        <Button variant="primary">Guardar cambios</Button>
      </SaveBar>
    </SettingsPage>
  );
}
