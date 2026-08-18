/**
 * Fixture data for the Mi Financiamiento consolidado.
 *
 * Transcribed from `numerus-verify-portal-mi-financiamiento.html`. As
 * everywhere else in this app, NOTHING here is computed: the official USE /
 * SEP / PIE / FICOM catalogue does not exist yet, so every figure is what the
 * mockup drew. See `docs/30-decisiones-pendientes.md`.
 */

import { SERIES } from './demo-data';

export const MI_FINANCIAMIENTO_KPIS = [
  {
    value: '$876,6M',
    label: 'Total financiamiento',
    note: '+1,1% vs mes anterior',
    tone: 'brand',
    accent: SERIES.verify,
  },
  {
    value: '6',
    label: 'Componentes activos',
    note: 'De 10 disponibles',
    tone: 'neutral',
    accent: SERIES.mineduc,
  },
  {
    value: '1',
    label: 'Reliquidación pendiente',
    note: 'Junio 2026',
    tone: 'warning',
    accent: SERIES.warning,
  },
  {
    value: 'FICOM',
    label: 'Régimen actual',
    note: 'No elegible Gratuidad',
    tone: 'neutral',
    accent: SERIES.ficom,
  },
] as const;

/**
 * One row per component of the sostenedor's financing.
 *
 * `state` is a classification, never a verdict: `REVISAR` means the difference
 * fell outside tolerance and a human has to look, not that MINEDUC paid wrong.
 * See regla inviolable #6.
 */
export type ComponentRow = {
  readonly label: string;
  readonly amount: string;
  readonly share: string;
  readonly verify: string;
  readonly mineduc: string;
  readonly diff: string;
  readonly state: 'ok' | 'review' | 'off';
  readonly stateLabel: string;
  /** Where "Ver detalle" goes. Null for components with no screen of their own. */
  readonly href: string | null;
  /** Shown instead of the link when `href` is null. */
  readonly hint?: string;
};

export const FINANCIAMIENTO_COMPONENTS: readonly ComponentRow[] = [
  {
    label: 'Subvención Base',
    amount: '$420,8M',
    share: '49,9%',
    verify: '$420,8M',
    mineduc: '$420,8M',
    diff: '$0',
    state: 'ok',
    stateLabel: 'OK',
    href: '/financiamiento/base',
  },
  {
    label: 'SEP',
    amount: '$237,2M',
    share: '28,2%',
    verify: '$237,2M',
    mineduc: '$237,2M',
    diff: '$0',
    state: 'ok',
    stateLabel: 'OK',
    href: '/financiamiento/sep',
  },
  {
    label: 'PIE',
    amount: '$101,7M',
    share: '12,1%',
    verify: '$101,7M',
    mineduc: '$100,4M',
    diff: '−$1,3M',
    state: 'review',
    stateLabel: 'REVISAR',
    href: '/financiamiento/pie',
  },
  {
    label: 'Carrera Docente',
    amount: '$50,8M',
    share: '6,0%',
    verify: '$50,8M',
    mineduc: '$50,8M',
    diff: '$0',
    state: 'ok',
    stateLabel: 'OK',
    href: '/financiamiento/carrera-docente',
  },
  {
    label: 'FICOM',
    amount: '−$28,0M',
    share: '3,3%',
    verify: '−$28,0M',
    mineduc: '−$23,4M',
    diff: '−$4,6M',
    state: 'review',
    stateLabel: 'REVISAR',
    href: '/financiamiento/ficom',
  },
  {
    label: 'Aporte por Gratuidad',
    amount: '+$34,2M',
    share: '4,1%',
    verify: '+$34,2M',
    mineduc: '+$34,2M',
    diff: '$0',
    state: 'ok',
    stateLabel: 'OK',
    href: '/financiamiento/gratuidad',
  },
  {
    label: 'SEP Preferentes',
    amount: '—',
    share: '—',
    verify: '—',
    mineduc: '—',
    diff: '—',
    state: 'off',
    stateLabel: 'NO ELEGIBLE',
    href: null,
    hint: 'Requiere Gratuidad',
  },
];
