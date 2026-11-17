/**
 * Builds the per-subvención screens from the demo cartera.
 *
 * The screens used to be transcribed from the mockups — pesos, schools that
 * exist nowhere else, totals that disagreed with the Home. Now every figure is
 * a sum over the colegios of the selected scope (`cartera.ts`), in UF, so Base
 * here, Base in Mi Financiamiento and Base in the Home's chart are one number.
 *
 * What is NOT here, on purpose: factors, USE values, tramos. The official
 * catalogue does not exist (CLAUDE.md §6.3, D-05), so those steps say
 * "pendiente" instead of showing a plausible number.
 */

import { dotacionFor, sumDotaciones, TRAMOS, tramoPredominante } from './carrera-docente';
import {
  attendancePermille,
  auditState,
  type Colegio,
  type ComponentKey,
  type Components,
  componentDifference,
  componentDiscrepancies,
  ficomNeto,
  formatPermille,
  formatUf,
  MONTHS,
  matriculaOf,
  monthlySeries,
  pieSplit,
  sepTotal,
  sumComponents,
} from './cartera';
import { SERIES } from './demo-data';
import { APORTES_NO_PERMANENTES } from './home-fixtures';
import type { KpiStripEntry, SchoolRow, SubvencionScreen } from './subvenciones';

const REGIMEN_BADGE = (col: Colegio) =>
  col.regimen === 'ficom' ? { badge: 'FICOM', tone: 'ficom' } : { badge: 'Gratuidad', tone: 'ok' };

const share = (part: number, whole: number) =>
  whole ? `${formatPermille(Math.round((part * 1000) / whole))}%` : '—';

const uf = (duf: number) => `${formatUf(duf)} UF`;
const ufSigned = (duf: number) => `${formatUf(duf, { sign: true })} UF`;

/** Monthly series of a component in UF (one decimal), for the sparkline. */
function evolution(colegios: readonly Colegio[], pick: (x: Components) => number): number[] {
  return monthlySeries(colegios).map((m) => pick(m) / 10);
}

/** Change of the current month vs the previous one, as a KPI note. */
function changeNote(colegios: readonly Colegio[], pick: (x: Components) => number): string {
  const series = monthlySeries(colegios);
  const prev = pick(series[series.length - 2] ?? series[0] ?? sumComponents([]));
  const cur = pick(series[series.length - 1] ?? sumComponents([]));
  if (!prev) return 'Sin mes anterior';
  const p = Math.round(((cur - prev) * 1000) / prev);
  return `${p >= 0 ? '+' : '−'}${formatPermille(Math.abs(p))}% vs junio`;
}

/** The Verify-vs-MINEDUC block and the difference KPI for one component. */
function compareFor(colegios: readonly Colegio[], key: ComponentKey, total: number) {
  const diff = componentDifference(colegios, key);
  const open = componentDiscrepancies(colegios, key);
  const kpi: KpiStripEntry = {
    value: ufSigned(diff),
    label: 'Diferencia vs MINEDUC',
    note: open.length ? `${open.length} fuera de tolerancia` : 'Dentro de tolerancia',
    tone: open.length ? 'error' : 'ok',
    accent: open.length ? SERIES.error : SERIES.ok,
  };
  return {
    kpi,
    compare: {
      verify: uf(total),
      mineduc: uf(total - diff),
      diff: ufSigned(diff),
      diffTone: open.length ? ('error' as const) : ('ok' as const),
      conclusion: open.length
        ? `Diferencia fuera de tolerancia en ${open.map((c) => c.nombre).join(', ')} — clasificación del sistema, no un veredicto`
        : 'Sin diferencias fuera de tolerancia este período',
    },
  };
}

const PENDING_FACTOR = 'Pendiente — catálogo oficial (D-05)';

export type SubvencionSlug =
  | 'base'
  | 'sep'
  | 'pie'
  | 'gratuidad'
  | 'ficom'
  | 'sned'
  | 'mantenimiento'
  | 'pro-retencion'
  | 'otros'
  | 'carrera-docente';

export function buildSubvencionScreen(
  slug: SubvencionSlug,
  colegios: readonly Colegio[],
): SubvencionScreen {
  const j = sumComponents(colegios.map((col) => col.julio));
  const n = colegios.length;
  const gratuidad = colegios.filter((col) => col.regimen === 'gratuidad');
  const ficom = colegios.filter((col) => col.regimen === 'ficom');

  switch (slug) {
    case 'base': {
      const { kpi, compare } = compareFor(colegios, 'Base', j.base);
      return {
        slug,
        code: 'Base',
        badge: `${n} ${n === 1 ? 'colegio' : 'colegios'}`,
        title: 'Subvención Base',
        subtitle:
          'El componente que sostiene todo el financiamiento, sobre la asistencia aplicable.',
        kpis: [
          {
            value: uf(j.base),
            label: 'Total Subvención Base',
            note: changeNote(colegios, (x) => x.base),
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${formatPermille(attendancePermille(colegios, 'real'))}%`,
            label: 'Asistencia Real',
            note: 'Julio 2026',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: matriculaOf(colegios).toLocaleString('es-CL'),
            label: 'Matrícula total',
            note: `${n} ${n === 1 ? 'colegio' : 'colegios'}`,
            tone: 'neutral',
            accent: SERIES.sep,
          },
          kpi,
        ],
        composition: {
          title: '¿Cómo se calcula tu Subvención Base?',
          headers: ['Paso', 'Valor', 'Detalle'],
          rows: [
            {
              component: '1 · Asistencia Real',
              cells: [`${formatPermille(attendancePermille(colegios, 'real'))}%`],
              note: 'Julio 2026 · ver Asistencia',
            },
            {
              component: '2 · Matrícula',
              cells: [matriculaOf(colegios).toLocaleString('es-CL')],
              note: 'Cursos del período',
            },
            {
              component: '3 · Factor por nivel y modalidad',
              cells: ['—'],
              note: PENDING_FACTOR,
              flagged: true,
            },
            { component: '4 · Valor USE', cells: ['—'], note: PENDING_FACTOR, flagged: true },
            { component: '5 · Resultado', cells: [uf(j.base)], note: 'Monto de demostración' },
          ],
          note: {
            tone: 'info',
            lead: 'Pasos pendientes:',
            text: 'el factor y el valor USE salen del catálogo oficial de fórmulas, que aún no existe. Hasta entonces el resultado es un monto de demostración, no un cálculo.',
          },
        },
        bySchool: {
          title: 'Subvención Base por colegio',
          headers: ['Colegio', 'Régimen', 'Matrícula', 'Asist. Real', 'Total'],
          rows: colegios.map((col) => ({
            colegio: col.nombre,
            cells: [
              REGIMEN_BADGE(col),
              matriculaOf([col]).toLocaleString('es-CL'),
              `${formatPermille(col.asistenciaReal)}%`,
            ],
            total: uf(col.julio.base),
          })),
        },
        evolution: evolution(colegios, (x) => x.base),
        compare,
        origin:
          'La Subvención Base se obtiene de la asistencia aplicable, la matrícula, el factor por nivel y modalidad y el valor USE vigente del mes de pago.',
        config: [
          { label: 'Colegios con Base activa', value: `${n} de ${n}`, tone: 'ok' },
          { label: 'Factor y valor USE', value: 'Pendientes (D-05)' },
        ],
      };
    }

    case 'sep': {
      const total = sepTotal(j);
      const { kpi, compare } = compareFor(colegios, 'SEP', total);
      return {
        slug,
        code: 'SEP',
        badge: '3 componentes',
        title: 'SEP',
        subtitle: 'Subvención Escolar Preferencial — Prioritarios, Preferentes y Concentración.',
        kpis: [
          {
            value: uf(total),
            label: 'Total SEP',
            note: changeNote(colegios, sepTotal),
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: uf(j.sepPrioritarios),
            label: 'Prioritarios',
            note: `${share(j.sepPrioritarios, total)} del total SEP`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: gratuidad.length ? uf(j.sepPreferentes) : 'No elegible',
            label: 'Preferentes',
            note: 'Solo colegios en Gratuidad',
            tone: 'warning',
            accent: SERIES.warning,
          },
          {
            value: uf(j.sepConcentracion),
            label: 'Concentración',
            note: `${share(j.sepConcentracion, total)} del total SEP`,
            tone: 'neutral',
            accent: SERIES.ficom,
          },
          kpi,
        ],
        composition: {
          headers: ['Componente', 'Monto', 'Participación', 'Condición de elegibilidad'],
          rows: [
            {
              component: 'Alumnos Prioritarios',
              cells: [uf(j.sepPrioritarios), share(j.sepPrioritarios, total)],
              note: 'Convenio SEP',
            },
            {
              component: 'Alumnos Preferentes',
              cells: gratuidad.length
                ? [uf(j.sepPreferentes), share(j.sepPreferentes, total)]
                : ['No elegible', '—'],
              note: 'Convenio SEP + Gratuidad',
              flagged: true,
            },
            {
              component: 'Concentración de Prioritarios',
              cells: [uf(j.sepConcentracion), share(j.sepConcentracion, total)],
              note: '% de prioritarios',
            },
          ],
          note: {
            tone: 'info',
            text: 'Los factores SEP por nivel y tramo salen del catálogo oficial, pendiente (D-05). Los montos son de demostración.',
          },
        },
        bySchool: {
          headers: ['Colegio', 'Régimen', 'Prioritarios', 'Preferentes', 'Concentración', 'Total'],
          rows: colegios.map(
            (col): SchoolRow => ({
              colegio: col.nombre,
              cells: [
                REGIMEN_BADGE(col),
                uf(col.julio.sepPrioritarios),
                col.regimen === 'ficom'
                  ? { badge: 'No elegible', tone: 'off' }
                  : uf(col.julio.sepPreferentes),
                uf(col.julio.sepConcentracion),
              ],
              total: uf(sepTotal(col.julio)),
              flagged: col.regimen === 'gratuidad',
            }),
          ),
          ...(ficom.length
            ? {
                note: {
                  tone: 'warning' as const,
                  lead: 'Regla aplicada:',
                  text: `SEP Preferentes solo aplica con convenio SEP y régimen de Gratuidad. ${ficom.map((c) => c.nombre).join(', ')} ${ficom.length === 1 ? 'opera' : 'operan'} en FICOM: figura “No elegible”, no es un error.`,
                },
              }
            : {}),
        },
        evolution: evolution(colegios, sepTotal),
        compare,
        origin:
          'SEP se calcula sobre la asistencia de alumnos prioritarios y preferentes de cada establecimiento, con los factores vigentes por nivel y el % de transferencia autorizado.',
        config: [
          { label: 'Convenio SEP', value: 'Vigente', tone: 'ok' },
          { label: 'Colegios elegibles Preferentes', value: `${gratuidad.length} de ${n}` },
        ],
      };
    }

    case 'pie': {
      const split = pieSplit(j.pie);
      const { kpi, compare } = compareFor(colegios, 'PIE', j.pie);
      return {
        slug,
        code: 'PIE',
        badge: 'Programa de Integración Escolar',
        title: 'PIE',
        subtitle:
          'Subvención por alumnos con Necesidades Educativas Especiales — Permanentes y Transitorias.',
        kpis: [
          {
            value: uf(j.pie),
            label: 'Total PIE',
            note: changeNote(colegios, (x) => x.pie),
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: uf(split.permanentes),
            label: 'NEE Permanentes',
            note: `${share(split.permanentes, j.pie)} del total PIE`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: uf(split.transitorias),
            label: 'NEE Transitorias',
            note: `${share(split.transitorias, j.pie)} del total PIE`,
            tone: 'neutral',
            accent: SERIES.ficom,
          },
          kpi,
        ],
        composition: {
          headers: ['Componente', 'Monto', 'Participación'],
          rows: [
            {
              component: 'NEE Permanentes',
              cells: [uf(split.permanentes), share(split.permanentes, j.pie)],
            },
            {
              component: 'NEE Transitorias',
              cells: [uf(split.transitorias), share(split.transitorias, j.pie)],
            },
          ],
          note: {
            tone: 'info',
            text: 'La división entre NEE Permanentes y Transitorias es de demostración (dos tercios / un tercio por colegio).',
          },
        },
        bySchool: {
          headers: ['Colegio', 'Régimen', 'Permanentes', 'Transitorias', 'Total'],
          rows: colegios.map((col) => {
            const s = pieSplit(col.julio.pie);
            return {
              colegio: col.nombre,
              cells: [REGIMEN_BADGE(col), uf(s.permanentes), uf(s.transitorias)],
              total: uf(col.julio.pie),
              flagged: col.diferenciaEn === 'PIE' && auditState(col) === 'discrepancia',
            };
          }),
        },
        evolution: evolution(colegios, (x) => x.pie),
        compare,
        origin:
          'PIE se calcula por alumno diagnosticado y vigente, según su categoría (Permanente o Transitoria) y el tipo de establecimiento, sobre la asistencia del período.',
        config: [{ label: 'Colegios con PIE', value: `${n} de ${n}` }],
      };
    }

    case 'gratuidad': {
      const { kpi, compare } = compareFor(colegios, 'Gratuidad', j.gratuidad);
      return {
        slug,
        code: 'Gratuidad',
        badge: `${gratuidad.length} de ${n} colegios`,
        title: 'Aporte por Gratuidad',
        subtitle:
          'Reemplaza el copago de las familias en los colegios adscritos — y es lo que habilita SEP Preferentes.',
        kpis: [
          {
            value: gratuidad.length ? uf(j.gratuidad) : 'No aplica',
            label: 'Total Aporte por Gratuidad',
            note: changeNote(colegios, (x) => x.gratuidad),
            tone: 'brand',
            accent: SERIES.gratuidad,
          },
          {
            value: `${gratuidad.length} de ${n}`,
            label: 'Colegios en Gratuidad',
            note: 'El resto opera en FICOM',
            tone: 'neutral',
            accent: SERIES.verify,
          },
          {
            value: matriculaOf(gratuidad).toLocaleString('es-CL'),
            label: 'Matrícula bajo Gratuidad',
            note: `De ${matriculaOf(colegios).toLocaleString('es-CL')} total`,
            tone: 'neutral',
            accent: SERIES.sep,
          },
          kpi,
        ],
        bySchool: {
          title: 'Aporte por Gratuidad por colegio',
          headers: ['Colegio', 'Régimen', 'Matrícula', 'Aporte', 'SEP Preferentes'],
          rows: colegios.map((col) => ({
            colegio: col.nombre,
            cells: [
              REGIMEN_BADGE(col),
              col.regimen === 'gratuidad' ? matriculaOf([col]).toLocaleString('es-CL') : '—',
              col.regimen === 'gratuidad'
                ? uf(col.julio.gratuidad)
                : { badge: 'No aplica', tone: 'off' },
            ],
            total: col.regimen === 'gratuidad' ? 'Elegible' : 'No elegible',
            flagged: col.regimen === 'gratuidad',
          })),
          note: {
            tone: 'warning',
            lead: 'Regla aplicada:',
            text: 'Gratuidad y FICOM son excluyentes por colegio: un establecimiento tiene uno u otro, nunca ambos, y siempre se muestran por separado.',
          },
        },
        secondary: {
          title: '¿Cómo afecta a SEP Preferentes?',
          headers: ['Colegio', 'Convenio SEP', 'Gratuidad', 'SEP Preferentes'],
          rows: colegios.map((col) => ({
            component: col.nombre,
            cells: [
              'Sí',
              col.regimen === 'gratuidad' ? 'Sí' : 'No (FICOM)',
              col.regimen === 'gratuidad' ? '✓ Elegible' : '✕ No elegible',
            ],
            flagged: col.regimen === 'ficom',
          })),
          note: {
            tone: 'info',
            lead: 'Condición:',
            text: 'SEP Preferentes exige a la vez convenio SEP y régimen Gratuidad. Como Gratuidad y FICOM son excluyentes, un colegio en FICOM nunca accede a este componente, sin importar su convenio SEP.',
          },
        },
        evolution: evolution(colegios, (x) => x.gratuidad),
        compare,
        origin:
          'El aporte por Gratuidad reemplaza el copago que las familias habrían pagado — se calcula por alumno matriculado en un colegio adscrito al régimen.',
        config: [{ label: 'Colegios adscritos', value: `${gratuidad.length} de ${n}` }],
      };
    }

    case 'ficom': {
      const neto = ficomNeto(j);
      const { kpi, compare } = compareFor(colegios, 'FICOM', neto);
      return {
        slug,
        code: 'FICOM',
        badge: `${ficom.length} de ${n} colegios`,
        title: 'FICOM',
        subtitle:
          'Financiamiento Compartido: aporte (positivo) menos descuento (negativo) igual a resultado neto.',
        kpis: [
          {
            value: ficom.length ? uf(neto) : 'No aplica',
            label: 'FICOM neto',
            note: 'Aporte − descuento',
            tone: 'brand',
            accent: SERIES.ficom,
          },
          {
            value: `+${formatUf(j.ficomAporte)} UF`,
            label: 'Aporte',
            note: 'Positivo',
            tone: 'ok',
            accent: SERIES.ok,
          },
          {
            value: `−${formatUf(j.ficomDescuento)} UF`,
            label: 'Descuento',
            note: 'Negativo',
            tone: 'warning',
            accent: SERIES.warning,
          },
          kpi,
        ],
        composition: {
          title: 'Aporte − descuento = neto',
          headers: ['Concepto', 'Monto'],
          rows: [
            { component: 'Aporte', cells: [`+${formatUf(j.ficomAporte)} UF`] },
            { component: 'Descuento', cells: [`−${formatUf(j.ficomDescuento)} UF`] },
            { component: 'Resultado neto', cells: [uf(neto)], flagged: true },
          ],
          note: {
            tone: 'info',
            text: 'FICOM nunca se muestra como un solo monto: el aporte y el descuento van por separado y su diferencia es el neto (revisión del CEO).',
          },
        },
        bySchool: {
          title: 'FICOM por colegio',
          headers: ['Colegio', 'Régimen', 'Aporte', 'Descuento', 'Neto'],
          rows: colegios.map((col) =>
            col.regimen === 'ficom'
              ? {
                  colegio: col.nombre,
                  cells: [
                    REGIMEN_BADGE(col),
                    `+${formatUf(col.julio.ficomAporte)}`,
                    `−${formatUf(col.julio.ficomDescuento)}`,
                  ],
                  total: uf(ficomNeto(col.julio)),
                  flagged: auditState(col) === 'discrepancia' && col.diferenciaEn === 'FICOM',
                }
              : { colegio: col.nombre, cells: [REGIMEN_BADGE(col), '—', '—'], total: 'No aplica' },
          ),
          ...(gratuidad.length
            ? {
                note: {
                  tone: 'info' as const,
                  text: 'Los colegios en Gratuidad no tienen FICOM: figuran como “No aplica”, nunca ocultos.',
                },
              }
            : {}),
        },
        evolution: evolution(colegios, ficomNeto),
        compare,
        origin:
          'El sostenedor cobra un copago a las familias y el Estado descuenta proporcionalmente de la subvención; Verify muestra el aporte, el descuento y el neto por separado.',
        config: [{ label: 'Colegios en FICOM', value: `${ficom.length} de ${n}` }],
      };
    }

    case 'carrera-docente': {
      const dotaciones = colegios.map((col) => dotacionFor(matriculaOf([col])));
      const total = sumDotaciones(dotaciones);
      const { kpi, compare } = compareFor(colegios, 'Carrera Docente', j.carreraDocente);
      return {
        slug,
        code: 'Carrera Docente',
        badge: `${TRAMOS.length} tramos`,
        title: 'Carrera Docente',
        subtitle:
          'Asignaciones del Sistema de Desarrollo Profesional Docente, según tramo de cada profesional.',
        kpis: [
          {
            value: uf(j.carreraDocente),
            label: 'Total Carrera Docente',
            note: changeNote(colegios, (x) => x.carreraDocente),
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: total.docentes.toLocaleString('es-CL'),
            label: 'Docentes en el sistema',
            note: `${n} ${n === 1 ? 'colegio' : 'colegios'}`,
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: total.avanzados.toLocaleString('es-CL'),
            label: 'Tramo Avanzado o superior',
            note: `${share(total.avanzados, total.docentes)} de la dotación`,
            tone: 'neutral',
            accent: SERIES.ok,
          },
          {
            value: total.enProceso.toLocaleString('es-CL'),
            label: 'Docentes en proceso de tramificación',
            note: 'No suman hasta confirmar su tramo',
            tone: total.enProceso ? 'warning' : 'neutral',
            accent: SERIES.warning,
          },
          kpi,
        ],
        composition: {
          title: 'Dotación por tramo profesional',
          headers: ['Tramo', 'Docentes', 'Asignación unitaria', 'Total'],
          rows: [
            ...TRAMOS.map((t) => ({
              component: t.label,
              cells: [
                total.porTramo[t.key].toLocaleString('es-CL'),
                uf(t.unitDuf),
                uf(total.porTramo[t.key] * t.unitDuf),
              ],
            })),
            {
              component: 'En proceso de tramificación',
              cells: [
                total.enProceso.toLocaleString('es-CL'),
                '—',
                `${uf(total.estimadoProcesoDuf)} est.`,
              ],
              flagged: true,
            },
          ],
          note: {
            tone: 'info',
            lead: 'Cómo se calcula:',
            text: 'Cada docente aporta una asignación fija según su tramo. Los docentes en proceso se estiman al monto de Temprano y no suman al total hasta que se confirme su tramo. El factor adicional por establecimiento rural o de alta concentración de prioritarios pertenece al catálogo oficial y aún no se aplica (D-05).',
          },
        },
        bySchool: {
          title: 'Carrera Docente por colegio',
          headers: ['Colegio', 'Docentes', 'Tramo predominante'],
          rows: colegios.map((col, i) => {
            const d = dotaciones[i] ?? dotacionFor(0);
            return {
              colegio: col.nombre,
              cells: [d.docentes.toLocaleString('es-CL'), tramoPredominante(d)],
              total: uf(d.totalDuf),
            };
          }),
        },
        compare,
        origin:
          'Cada docente aporta una asignación fija según su tramo vigente en el Registro Público Docente del CPEIP. En el prototipo la dotación se deriva de la matrícula de cada colegio, porque el registro aún no está conectado.',
        configTitle: 'Configuración Carrera Docente',
        config: [
          { label: 'Docentes en el sistema', value: total.docentes.toLocaleString('es-CL') },
          { label: 'Fuente de los tramos', value: 'Demostración (CPEIP pendiente)' },
        ],
      };
    }

    case 'otros': {
      // The demo cartera carries no "Otros" component, so the total is a true
      // zero: it adds nothing to the Resumen. The mockup's per-colegio zone /
      // ruralidad / internado flags are not in the cartera and are not invented
      // here — the table lists what the cartera does know (comuna).
      const COMPONENTES = [
        ['Asignación de Internado', 'Requiere internado habilitado'],
        ['Asignación Zona Extrema', 'Requiere ubicación en zona extrema'],
        ['Bonificación de Ruralidad', 'Requiere matrícula mayoritariamente rural'],
        [
          'Ajustes y reliquidaciones puntuales',
          'Correcciones excepcionales de períodos anteriores',
        ],
      ] as const;
      return {
        slug,
        code: 'Otros',
        badge: 'Componentes menores',
        title: 'Otros',
        subtitle:
          'Aportes complementarios de menor cuantía — Internado, Zona Extrema, Ruralidad y ajustes puntuales.',
        kpis: [
          {
            value: uf(0),
            label: 'Total Otros',
            note: 'Sin componentes activos',
            tone: 'neutral',
            accent: SERIES.verify,
          },
          {
            value: '0',
            label: 'Componentes activos este período',
            note: 'Ninguno aplica hoy',
            tone: 'neutral',
            accent: SERIES.sep,
          },
          {
            value: String(COMPONENTES.length),
            label: 'Componentes disponibles',
            note: 'No aplican hoy',
            tone: 'neutral',
            accent: SERIES.gratuidad,
          },
          {
            value: ufSigned(0),
            label: 'Diferencia vs MINEDUC',
            note: 'Sin discrepancia',
            tone: 'ok',
            accent: SERIES.ok,
          },
        ],
        composition: {
          title: 'Componentes agrupados en "Otros"',
          headers: ['Componente', 'Condición de aplicación', 'Monto este período', 'Estado'],
          rows: COMPONENTES.map(([component, condition]) => ({
            component,
            cells: [condition, uf(0), 'No aplica'],
          })),
          note: {
            tone: 'info',
            text: '"Otros" agrupa asignaciones de baja frecuencia o baja cuantía. Ninguno de los colegios del alcance cumple hoy las condiciones para activarlas; se muestran para saber qué existe y bajo qué condición se activaría.',
          },
        },
        bySchool: {
          title: 'Condiciones por colegio',
          headers: ['Colegio', 'Comuna', 'Componentes activos', 'Monto'],
          rows: colegios.map((col) => ({
            colegio: col.nombre,
            cells: [col.comuna, `0 de ${COMPONENTES.length}`],
            total: uf(0),
          })),
        },
        compare: {
          verify: uf(0),
          mineduc: uf(0),
          diff: ufSigned(0),
          diffTone: 'ok',
          conclusion: 'Sin diferencias: ningún componente de Otros está activo',
        },
        originTitle: '¿Cuándo se activaría?',
        origin:
          'Estos componentes se activan si un colegio cambia de condición geográfica, abre un internado, o si MINEDUC aplica una reliquidación excepcional. No requieren configuración manual del sostenedor.',
        configTitle: 'Configuración',
        config: [
          { label: 'Componentes monitoreados', value: String(COMPONENTES.length) },
          { label: 'Activos este período', value: '0' },
        ],
      };
    }

    default: {
      // SNED, Mantenimiento, Pro-Retención: non-permanent contributions, never
      // part of the monthly figure.
      const nombre = {
        sned: 'SNED',
        mantenimiento: 'Mantenimiento',
        'pro-retencion': 'Pro Retención',
      }[slug];
      const aporte = APORTES_NO_PERMANENTES.find((a) => a.nombre === nombre);
      const montos = aporte?.montos ?? {};
      const eligible = colegios.filter((col) => montos[col.rbd] !== undefined);
      const total = eligible.reduce((acc, col) => acc + (montos[col.rbd] ?? 0), 0);
      return {
        slug,
        // Matches the pill label in SUBVENCION_TABS.
        code: nombre === 'Pro Retención' ? 'Pro-Retención' : nombre,
        badge: 'Aporte no permanente',
        title: nombre === 'Pro Retención' ? 'Pro-Retención' : nombre,
        subtitle: 'Aporte no permanente: se paga en su mes, aparte del financiamiento mensual.',
        kpis: [
          {
            value: eligible.length ? uf(total) : '—',
            label: `Total ${nombre}`,
            note: `Pago en ${aporte?.mesPago ?? '—'}`,
            tone: 'brand',
            accent: SERIES.verify,
          },
          {
            value: `${eligible.length} de ${n}`,
            label: 'Colegios elegibles',
            note: eligible.length === n ? 'Todos' : 'Ver por colegio',
            tone: 'neutral',
            accent: SERIES.mineduc,
          },
          {
            value: aporte?.mesPago ?? '—',
            label: 'Mes de pago',
            note: '2026',
            tone: 'neutral',
            accent: SERIES.sep,
          },
        ],
        bySchool: {
          title: `${nombre} por colegio`,
          headers: ['Colegio', 'Régimen', 'Elegibilidad', 'Monto'],
          rows: colegios.map((col) => ({
            colegio: col.nombre,
            cells: [
              REGIMEN_BADGE(col),
              montos[col.rbd] !== undefined
                ? { badge: 'Elegible', tone: 'ok' }
                : { badge: 'No elegible', tone: 'off' },
            ],
            total: montos[col.rbd] !== undefined ? uf(montos[col.rbd] ?? 0) : '—',
          })),
          note: {
            tone: 'info',
            text: 'Mes de pago y elegibilidad son datos de demostración; las reglas reales vienen del catálogo versionado.',
          },
        },
        compare: {
          verify: eligible.length ? uf(total) : '—',
          mineduc: 'Sin liquidación',
          diff: '—',
          diffTone: 'ok',
          conclusion: `Se compara cuando MINEDUC liquide el pago de ${aporte?.mesPago?.toLowerCase() ?? '—'}`,
        },
        origin:
          'Los aportes no permanentes se informan aparte: no suman al financiamiento mensual ni al gráfico del Resumen.',
        config: [{ label: 'Categoría', value: 'Aporte no permanente' }],
      };
    }
  }
}

/** The months under the sparkline, aligned with `MONTHS`. */
export const EVOLUTION_LABELS = MONTHS;
