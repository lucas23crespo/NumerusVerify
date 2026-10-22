import type { Metadata } from 'next';
import { IntegrationHeader } from '@/components/shell/integration-header';
import { SaveBar, SettingRow, SettingsPage } from '@/components/shell/settings-page';
import { ActivityList } from '@/components/ui/activity-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, Panel } from '@/components/ui/card';
import { Toggle } from '@/components/ui/choice';
import { TextInput } from '@/components/ui/form';
import { SyncIcon, WarningIcon } from '@/components/ui/icons';
import { Segmented } from '@/components/ui/segmented';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { ELEV_AVERAGES, ELEV_HISTORY, SERIES } from '@/lib/demo-data';

export const metadata: Metadata = { title: 'Integración Elev — Numerus Verify' };

export default function IntegracionElevPage() {
  return (
    <SettingsPage
      title="Integración con Elev Educación"
      subtitle="Trae la asistencia diaria de alumnos hacia el motor de promedios de Numerus Verify"
    >
      <IntegrationHeader
        name="Elev Educación"
        description="Gestión escolar y asistencia de alumnos — Grupo Numerus"
        accent={[SERIES.verify, SERIES.mineduc]}
        mark={<SyncIcon width="24" height="24" />}
      >
        <SettingRow
          label="Sincronización de asistencia"
          hint="Trae el registro diario de asistencia de alumnos desde Elev hacia Numerus Verify"
          control={<Toggle label="Sincronización de asistencia" defaultOn showStatus />}
        />
        <SettingRow
          label="Última sincronización"
          hint="Corre cada mañana antes del cálculo de promedios"
          control={
            <span className="font-data text-[14px] text-text">
              Hoy, 06:15 — {ELEV_AVERAGES.length} colegios, 21 días de julio
            </span>
          }
        />
        <div className="flex items-start gap-3 border-t border-border pt-4">
          <span className="mt-0.5 shrink-0 text-state-warning">
            <WarningIcon width="16" height="16" />
          </span>
          <p className="text-[14px] leading-relaxed text-text-muted">
            Elev registra asistencia de <b className="font-semibold text-text">alumnos</b>. Para
            asistencia de trabajadores (RRHH), la integración correspondiente es Zentime, que está
            fuera del alcance de Numerus Verify.
          </p>
        </div>
      </IntegrationHeader>

      <Panel
        title="Motor de promedios de asistencia"
        subtitle="Cómo se calcula el promedio que alimenta la validación SEP/PIE/FICOM"
      >
        {/* Rule #3: these parameters change the result, so they are part of the
            rule chain and must be versioned with a validity range and frozen
            into the snapshot. The prototype cannot show that history because
            no versioning exists yet — saying so beats implying it is settled. */}
        <Card className="mt-3 mb-1 border-brand bg-brand-wash px-4 py-3">
          <p className="text-[13px] leading-relaxed text-text-muted">
            Estos parámetros afectan el monto calculado, así que forman parte de la cadena de
            reglas: cada cambio va versionado con su rango de vigencia y congelado en el snapshot de
            la ejecución. El versionado todavía no está implementado — ver{' '}
            <span className="font-data text-[12.5px]">docs/30-decisiones-pendientes.md</span>.
          </p>
        </Card>

        <div className="mt-2">
          <SettingRow
            label="Ventana de cálculo"
            hint="Días considerados para el promedio mensual"
            control={
              <Segmented
                label="Ventana de cálculo"
                options={['Mes calendario', 'Días hábiles', 'Personalizado']}
                defaultValue="Días hábiles"
              />
            }
          />
          <SettingRow
            label="Excluir feriados y suspensiones"
            hint="Usa el calendario escolar oficial cargado en Elev"
            control={<Toggle label="Excluir feriados y suspensiones" defaultOn showStatus />}
          />
          <SettingRow
            label="Justificativos médicos"
            hint="Suma como asistencia según Ley 21.719 cuando aplica"
            control={<Toggle label="Justificativos médicos" defaultOn showStatus />}
          />
          <div className="flex items-center justify-between gap-6 border-b border-border py-4">
            <div className="min-w-0">
              <label
                htmlFor="elev-min-days"
                className="text-[14.5px] font-semibold text-text-strong"
              >
                Umbral mínimo de días registrados
              </label>
              <p className="mt-0.5 text-[13px] text-text-muted">
                Días mínimos con datos para calcular un promedio válido
              </p>
            </div>
            <TextInput
              id="elev-min-days"
              defaultValue="15"
              inputMode="numeric"
              className="max-w-[120px] shrink-0 font-data"
            />
          </div>
          <SettingRow
            label="Recalcular automáticamente"
            hint="Al llegar nueva asistencia desde Elev, recalcula el promedio del mes en curso"
            control={<Toggle label="Recalcular automáticamente" defaultOn showStatus />}
          />
        </div>
      </Panel>

      <Panel
        title="Promedios calculados — julio 2026"
        subtitle="Últimos colegios procesados por el motor tras la sincronización con Elev"
      >
        <div className="mt-2">
          <Table caption="Promedios de asistencia calculados por establecimiento, con los días sincronizados desde Elev.">
            <thead>
              <tr>
                <Th>RBD</Th>
                <Th>Colegio</Th>
                <Th numeric>Días sincronizados</Th>
                <Th numeric>Promedio</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {ELEV_AVERAGES.map((row) => (
                <Tr key={row.rbd}>
                  <Td numeric className="text-left">
                    {row.rbd}
                  </Td>
                  <Td>{row.colegio}</Td>
                  <Td
                    numeric
                    className={row.tone === 'ok' ? 'text-text-muted' : 'text-state-warning'}
                  >
                    {row.dias}
                  </Td>
                  <Td
                    numeric
                    className={
                      row.promedio === '—' ? 'text-text-muted' : 'font-semibold text-text-strong'
                    }
                  >
                    {row.promedio}
                  </Td>
                  <Td>
                    <Badge tone={row.tone}>{row.estado}</Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Panel>

      <Panel
        title="Historial de sincronización"
        subtitle="Últimos eventos entre Elev Educación y el motor de promedios"
      >
        <ActivityList entries={ELEV_HISTORY} />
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
