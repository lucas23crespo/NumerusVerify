import {
  CalendarIcon,
  CardIcon,
  ChartIcon,
  ClipboardIcon,
  DocumentIcon,
  HomeIcon,
  LayersIcon,
  LogIcon,
  MoneyIcon,
  PlugIcon,
  SchoolIcon,
  SettingsIcon,
  ShieldIcon,
  SparkleIcon,
  UploadIcon,
  UsersIcon,
  WarningIcon,
} from '@/components/ui/icons';
import type { NavIcon } from '@/lib/navigation';

/**
 * The one place a `NavIcon` key becomes a glyph.
 *
 * `navigation.ts` and `consola-navigation.ts` are plain `.ts` and hold no JSX,
 * so they name a glyph and this resolves it. Shared by both rails on purpose:
 * two copies would let the Portal and the Consola drift into drawing different
 * icons for the same concept, which is exactly the kind of small inconsistency
 * that makes two areas of one product feel like two products.
 */
export const NAV_ICON: Record<NavIcon, typeof HomeIcon> = {
  home: HomeIcon,
  audits: ClipboardIcon,
  discrepancies: WarningIcon,
  projections: ChartIcon,
  grant: LayersIcon,
  upload: UploadIcon,
  schools: SchoolIcon,
  reports: DocumentIcon,
  settings: SettingsIcon,
  planning: CalendarIcon,
  simulation: SparkleIcon,
  users: UsersIcon,
  card: CardIcon,
  shield: ShieldIcon,
  plug: PlugIcon,
  layers: LayersIcon,
  money: MoneyIcon,
  log: LogIcon,
};
