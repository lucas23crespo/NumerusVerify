import type { Metadata } from 'next';
import { IntegrationHeader } from '@/components/shell/integration-header';
import { SaveBar, SettingRow, SettingsPage } from '@/components/shell/settings-page';
import { ActivityList } from '@/components/ui/activity-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { TextInput } from '@/components/ui/form';
import { DocumentIcon } from '@/components/ui/icons';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { SERIES, SIGE_HISTORY, SIGE_PAYMENT_ORDERS } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Integración SIGE — Numerus Verify' };

export default function IntegracionSigePage() {
  return (
    <SettingsPage
      title="Integración con SIGE"
      subtitle="Valida órdenes de pago cruzando matrícula y asistencia oficial contra el cálculo de Numerus Verify"
    >
      <IntegrationHeader
        name="SIGE — MINEDUC"
        description="Sistema de Información General de Estudiantes"
        accent={[SERIES.pie, SERIES.warning]}
        mark={<DocumentIcon width="24" height="24" />}
      >
        <SettingRow
          label="Validación automática de órdenes de pago"
          hint="Cruza cada orden de pago MINEDUC contra matrícula y asistencia oficial en SIGE"
          control={<Toggle label="Validación automática de órdenes de pago" defaultOn showStatus />}
        />
        <SettingRow
          label="Última consulta a SIGE"
          hint="Consulta programada diaria al servicio web"
          control={
            <span className="font-data text-[14px] text-text">
              Hoy, 07:45 — {SIGE_PAYMENT_ORDERS.length} RBD consultados
            </span>
          }
        />
        <SettingRow
          label="Credenciales de acceso"
          hint="Certificado digital institucional vigente hasta dic 2026"
          control={
            <Button className="border-border bg-state-pending-wash font-data text-[13px] text-state-pending hover:bg-state-pending-wash">
              Renovar certificado
            </Button>
          }
        />
      </IntegrationHeader>

      <Panel
        title="Reglas de validación"
        subtitle="Qué se compara entre la orden de pago y los datos oficiales SIGE antes de aprobar la conciliación"
      >
        <div className="mt-2">
          <SettingRow
            label="Matrícula vigente por RBD"
            hint="Verifica que el número de alumnos coincida con SIGE al corte del mes"
            control={<Toggle label="Matrícula vigente por RBD" defaultOn showStatus />}
          />
          <SettingRow
            label="Promedio de asistencia mensual"
            hint="Contra el reporte de asistencia diaria cargado en Numerus Verify"
            control={<Toggle label="Promedio de asistencia mensual" defaultOn showStatus />}
          />
          <SettingRow
            label="Factor de prioridad SEP"
            hint="Valida clasificación de alumnos prioritarios/preferentes vigente"
            control={<Toggle label="Factor de prioridad SEP" defaultOn showStatus />}
          />
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <label
                htmlFor="sige-tolerance"
                className="text-[14.5px] font-semibold text-text-strong"
              >
                Tolerancia de diferencia
              </label>
              <p className="mt-0.5 text-[13px] text-text-muted">
                Diferencia máxima entre monto SIGE y monto calculado antes de marcar discrepancia.
                Cambiarla queda en el log inmutable y no afecta ejecuciones cerradas.
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-2.5">
              <TextInput
                id="sige-tolerance"
                defaultValue="0,50"
                inputMode="decimal"
                className="max-w-[120px] font-data"
              />
              <span className="text-[14px] text-text-muted">UF</span>
            </span>
          </div>
        </div>
      </Panel>

      <Panel
        title="Órdenes de pago recientes"
        subtitle="Cruce entre monto SIGE y monto calculado por Numerus Verify — periodo julio 2026"
        action={<Button>Ver todas →</Button>}
      >
        <div className="mt-2">
          <Table caption="Órdenes de pago recientes: monto informado por SIGE, monto calculado por Numerus Verify y resultado del cruce.">
            <thead>
              <tr>
                <Th>RBD</Th>
                <Th>Colegio</Th>
                <Th numeric>Monto SIGE</Th>
                <Th numeric>Monto calculado</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {SIGE_PAYMENT_ORDERS.map((order) => (
                <Tr key={order.rbd}>
                  <Td numeric className="text-left">
                    {order.rbd}
                  </Td>
                  <Td>{order.colegio}</Td>
                  <Td numeric className="text-text-muted">
                    {order.montoSige}
                  </Td>
                  <Td
                    numeric
                    className={
                      order.tone === 'error'
                        ? 'text-state-error-ink'
                        : order.tone === 'warning'
                          ? 'text-state-warning'
                          : 'text-text-muted'
                    }
                  >
                    {order.montoCalculado}
                  </Td>
                  <Td>
                    <Badge tone={order.tone}>{order.estado}</Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Panel>

      <Panel
        title="Historial de consultas"
        subtitle="Últimas comunicaciones con el servicio web SIGE"
      >
        <ActivityList entries={SIGE_HISTORY} />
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
