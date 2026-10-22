/**
 * The shape of the per-subvención detail screens (SEP, PIE, …) and the pill
 * row that switches between them.
 *
 * The screens themselves are built from the demo cartera by
 * `subvencion-builder.ts`; this module only names the shape they share — they
 * are the same page with different rows.
 */

/**
 * The pill row across the top of every subvención screen.
 *
 * `href` is null for the ones the mockups route back to Mi Financiamiento
 * rather than to a screen of their own. Rendering them as plain text instead of
 * dead links is the honest option: a pill that looks clickable and goes nowhere
 * teaches people to distrust the whole row.
 */
export const SUBVENCION_TABS = [
  { label: 'Base', href: '/financiamiento/base' },
  { label: 'SEP', href: '/financiamiento/sep' },
  { label: 'PIE', href: '/financiamiento/pie' },
  { label: 'Carrera Docente', href: '/financiamiento/carrera-docente' },
  { label: 'SNED', href: '/financiamiento/sned' },
  { label: 'FICOM', href: '/financiamiento/ficom' },
  { label: 'Gratuidad', href: '/financiamiento/gratuidad' },
  { label: 'Mantenimiento', href: '/financiamiento/mantenimiento' },
  { label: 'Pro-Retención', href: '/financiamiento/pro-retencion' },
  { label: 'Otros', href: '/financiamiento/otros' },
] as const;

export type KpiStripEntry = {
  readonly value: string;
  readonly label: string;
  readonly note: string;
  /** Tints the value and the note. `neutral` leaves them in the body colour. */
  readonly tone: 'neutral' | 'ok' | 'warning' | 'error' | 'brand';
  readonly accent: string;
};

export type CompositionRow = {
  readonly component: string;
  readonly cells: readonly string[];
  readonly note?: string;
  /** Highlights the row, for the component with a condition attached to it. */
  readonly flagged?: boolean;
};

export type SchoolRow = {
  readonly colegio: string;
  readonly cells: readonly (string | { readonly badge: string; readonly tone: string })[];
  readonly total: string;
  readonly flagged?: boolean;
};

export type PanelNote = {
  readonly tone: 'info' | 'warning';
  readonly lead?: string;
  readonly text: string;
};

/**
 * A table panel: the shape all ten screens build their left column out of.
 *
 * `title` overrides the default the screen would derive from its code, because
 * the mockups name the same slot differently on every page — "Composición de
 * SEP", "Las 3 tablas de FICOM", "Dotación por tramo profesional", "¿Cómo se
 * calcula tu Subvención Base?".
 */
export type TablePanel = {
  readonly title?: string;
  readonly headers: readonly string[];
  readonly rows: readonly CompositionRow[];
  readonly note?: PanelNote;
};

export type SubvencionScreen = {
  readonly slug: string;
  readonly code: string;
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly kpis: readonly KpiStripEntry[];
  /**
   * Optional: four of the ten screens have no composition table at all.
   * Pro-Retención, Mantenimiento and SNED go straight to the per-colegio
   * breakdown, because their amount has no components to decompose.
   */
  readonly composition?: TablePanel;
  readonly bySchool: {
    readonly title?: string;
    readonly headers: readonly string[];
    readonly rows: readonly SchoolRow[];
    readonly note?: PanelNote;
  };
  /**
   * An extra table below the per-colegio breakdown, for the screens that carry
   * one: Gratuidad's effect on SEP Preferentes, Mantenimiento's rendición de
   * uso, SNED's selection history.
   */
  readonly secondary?: TablePanel;
  /**
   * Six monthly totals, in millions of pesos, for the evolution sparkline.
   * Omitted on the screens the mockups draw without one — Carrera Docente,
   * Mantenimiento, SNED and Otros, whose amounts do not move month to month.
   */
  readonly evolution?: readonly number[];
  readonly compare: {
    readonly verify: string;
    readonly mineduc: string;
    readonly diff: string;
    readonly diffTone: 'ok' | 'error';
    readonly conclusion: string;
  };
  /** Defaults to "¿De dónde sale este monto?"; Otros asks a different question. */
  readonly originTitle?: string;
  readonly origin: string;
  /** Defaults to `Configuración {code} del sostenedor`. */
  readonly configTitle?: string;
  readonly config: readonly {
    readonly label: string;
    readonly value: string;
    readonly tone?: 'ok';
  }[];
};
