import { PageHeader } from '@/components/shell/page-header';
import { Card } from '@/components/ui/card';
import { SubvencionTabs } from './pieces';

/**
 * A component of financing the demo cartera does not carry yet (Carrera
 * Docente, Otros). The previous screens showed mockup figures in pesos that
 * could not add up with anything else in the app; an honest "not in the
 * prototype's data" beats a number that disagrees with the Resumen.
 */
export function OutsideCartera({
  code,
  title,
  what,
}: {
  code: string;
  title: string;
  what: string;
}) {
  return (
    <>
      <PageHeader
        breadcrumb={['Financiamiento', 'Mi Financiamiento', code]}
        title={title}
        subtitle={what}
      />
      <SubvencionTabs current={code} />
      <Card className="flex flex-col items-start gap-3 px-8 py-10">
        <p className="rounded-[15px] bg-state-pending-wash px-3 py-1 text-[13px] font-medium text-state-pending-ink">
          Sin datos en la cartera de demostración
        </p>
        <h2 className="text-[22px] font-medium tracking-[-0.4px] text-text-strong">{title}</h2>
        <p className="max-w-xl text-[15px] leading-relaxed text-text-muted">
          Este componente aún no está en los datos de demostración del prototipo, así que no suma al
          financiamiento del Resumen ni de Mi Financiamiento. Se mostrará aquí, con su detalle por
          colegio, cuando se incorpore.
        </p>
      </Card>
    </>
  );
}
