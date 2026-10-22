import { redirect } from 'next/navigation';

/**
 * A route from the previous IA. Its screen showed mockup fixtures that could
 * not add up with the demo cartera, so it now lands on the screen that
 * replaced it — a redirect rather than a 404, for links written before.
 */
export default function LegacyRedirect() {
  redirect('/asistencia/proyeccion');
}
