import { redirect } from 'next/navigation';

/**
 * `/dashboard` moved to `/resumen` when the Portal adopted the accordion IA.
 *
 * Left as a redirect rather than deleted: the old path is in bookmarks, in the
 * search index and in links written before the move, and a 404 teaches people
 * the app lost their page.
 */
export default function DashboardRedirectPage() {
  redirect('/resumen');
}
