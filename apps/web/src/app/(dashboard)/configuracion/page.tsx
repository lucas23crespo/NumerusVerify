import { redirect } from 'next/navigation';

/** `/configuracion` has no screen of its own; General is the landing section. */
export default function ConfiguracionIndex() {
  redirect('/configuracion/general');
}
