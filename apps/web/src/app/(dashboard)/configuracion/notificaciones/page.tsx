import type { Metadata } from 'next';
import { SaveBar, SettingRow, SettingsPage } from '@/components/shell/settings-page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { NOTIFICATION_CHANNELS, NOTIFICATION_RULES } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Notificaciones — Numerus Verify' };

export default function NotificacionesPage() {
  return (
    <SettingsPage
      title="Notificaciones"
      subtitle="Reglas de alerta y canales de aviso para eventos de auditoría"
    >
      <Panel
        title="Canales de aviso"
        subtitle="Dónde quieres recibir las notificaciones del sistema"
      >
        <div className="mt-2">
          {NOTIFICATION_CHANNELS.map((channel) => (
            <SettingRow
              key={channel.label}
              label={channel.label}
              hint={channel.hint}
              control={<Toggle label={channel.label} defaultOn={channel.on} showStatus />}
            />
          ))}
        </div>
      </Panel>

      <Panel
        title="Reglas por tipo de evento"
        subtitle="Qué canal se usa según la severidad del evento detectado"
      >
        <div className="mt-2">
          <Table caption="Canales activos por tipo de evento: sistema, correo y SMS.">
            <thead>
              <tr>
                <Th>Evento</Th>
                <Th>Sistema</Th>
                <Th>Correo</Th>
                <Th>SMS</Th>
              </tr>
            </thead>
            <tbody>
              {NOTIFICATION_RULES.map((rule) => (
                <Tr key={rule.evento}>
                  <Td>
                    <Badge tone={rule.tone}>{rule.evento}</Badge>
                  </Td>
                  <Td>
                    <Toggle label={`Sistema — ${rule.evento}`} defaultOn={rule.sistema} />
                  </Td>
                  <Td>
                    <Toggle label={`Correo — ${rule.evento}`} defaultOn={rule.correo} />
                  </Td>
                  <Td>
                    <Toggle label={`SMS — ${rule.evento}`} defaultOn={rule.sms} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Panel>

      <Panel
        title="Frecuencia del resumen"
        subtitle="Cada cuánto se agrupan las alertas no críticas para evitar saturación"
      >
        <div className="mt-2">
          <SettingRow
            label="Agrupar notificaciones"
            hint="Las alertas críticas nunca se agrupan"
            control={
              <Segmented
                label="Frecuencia de agrupación"
                options={['Inmediato', 'Cada hora', 'Diario']}
                defaultValue="Cada hora"
              />
            }
          />
        </div>
      </Panel>

      <SaveBar>
        <Button>Cancelar</Button>
        <Button variant="primary">Guardar cambios</Button>
      </SaveBar>
    </SettingsPage>
  );
}
