import type { Metadata } from 'next';
import { IntegrationHeader } from '@/components/shell/integration-header';
import { SaveBar, SettingRow, SettingsPage } from '@/components/shell/settings-page';
import { ActivityList } from '@/components/ui/activity-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { CardIcon } from '@/components/ui/icons';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { FINANZAS_ACCOUNT_MAP, FINANZAS_HISTORY, SERIES } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Integración Finanzas — Numerus Verify' };

export default function IntegracionFinanzasPage() {
  return (
    <SettingsPage
      title="Integración con Numerus Finanzas"
      subtitle="Sincroniza liquidaciones, plan de cuentas y conciliaciones con tu módulo contable"
    >
      <IntegrationHeader
        name="Numerus Finanzas"
        description="Módulo contable y financiero de Grupo Numerus"
        accent={[SERIES.ficom, SERIES.sep]}
        mark={<CardIcon width="24" height="24" />}
      >
        <SettingRow
          label="Sincronización activa"
          hint="Mantiene liquidaciones y conciliaciones actualizadas entre ambos sistemas"
          control={<Toggle label="Sincronización activa" defaultOn showStatus />}
        />
        <SettingRow
          label="Última sincronización"
          hint="Ejecución programada del día"
          control={
            <span className="font-data text-[14px] text-text">
              Hoy, 08:32 — conciliaciones de julio procesadas
            </span>
          }
        />
        <SettingRow
          label="Entorno conectado"
          hint="Producción y QA generan reportes con el mismo formato pero datos independientes"
          control={
            <Segmented
              label="Entorno conectado"
              options={['Producción', 'QA']}
              defaultValue="Producción"
            />
          }
        />
      </IntegrationHeader>

      <Panel
        title="Qué se sincroniza"
        subtitle="Selecciona los módulos que se conectan automáticamente con Numerus Finanzas"
      >
        <div className="mt-2">
          <SettingRow
            label="Liquidaciones de subvención"
            hint="SEP, PIE, FICOM y subvención regular"
            control={<Toggle label="Liquidaciones de subvención" defaultOn showStatus />}
          />
          <SettingRow
            label="Conciliaciones aprobadas"
            // The mockup reads "Genera asiento contable automático al conciliar".
            // Rule #6: only an Auditor's approval closes a conciliation, and the
            // voucher is a *proposal* until then. Wording follows the rule.
            hint="Genera la propuesta de asiento cuando la conciliación del periodo queda cerrada"
            control={<Toggle label="Conciliaciones aprobadas" defaultOn showStatus />}
          />
          <SettingRow
            label="Discrepancias resueltas"
            hint="Notas de ajuste automáticas hacia el libro mayor"
            control={<Toggle label="Discrepancias resueltas" defaultOn={false} showStatus />}
          />
          <SettingRow
            label="Frecuencia de sincronización"
            hint="Cada cuánto se empujan los cambios al módulo contable"
            control={
              <Segmented
                label="Frecuencia de sincronización"
                options={['Tiempo real', 'Cada hora', 'Diaria']}
                defaultValue="Cada hora"
              />
            }
          />
        </div>
      </Panel>

      <Panel
        title="Mapeo con plan de cuentas"
        subtitle="Cómo se registran las subvenciones conciliadas en el plan de cuentas NIIF para PYMES"
      >
        <div className="mt-2">
          <Table caption="Mapeo entre cada origen de Numerus Verify y su cuenta contable en Numerus Finanzas.">
            <thead>
              <tr>
                <Th>Origen Numerus Verify</Th>
                <Th>Cuenta contable</Th>
                <Th>Tipo flujo</Th>
                <Th>Acción</Th>
              </tr>
            </thead>
            <tbody>
              {FINANZAS_ACCOUNT_MAP.map((row) => (
                <Tr key={row.origen}>
                  <Td>{row.origen}</Td>
                  <Td className="font-data text-[13px]">{row.cuenta}</Td>
                  <Td>
                    <Badge tone={row.mapped ? 'ok' : 'warning'}>{row.flujo}</Badge>
                  </Td>
                  <Td>
                    <Button
                      className="px-3 py-1.5 text-[12.5px]"
                      aria-label={`${row.mapped ? 'Editar' : 'Configurar'} el mapeo de ${row.origen}`}
                    >
                      {row.mapped ? 'Editar' : 'Configurar'}
                    </Button>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Panel>

      <Panel
        title="Historial de sincronización"
        subtitle="Últimos eventos entre Numerus Verify y Numerus Finanzas"
      >
        <ActivityList entries={FINANZAS_HISTORY} />
      </Panel>

      <SaveBar>
        <Button className="border-state-error/40 bg-state-error-wash text-state-error-ink hover:bg-state-error-wash">
          Desconectar
        </Button>
        <Button variant="primary">Guardar cambios</Button>
      </SaveBar>
    </SettingsPage>
  );
}
