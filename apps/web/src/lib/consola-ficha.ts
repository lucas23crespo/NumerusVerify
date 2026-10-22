/**
 * The commercial panels the mockup drew for one client only — Fundación
 * Educacional Los Andes: health score, Numerus ecosystem, YTD billing.
 *
 * Everything else on the ficha (colegios, attendance, Verify vs MINEDUC) is
 * derived from the demo cartera for every sostenedor. These stay fixtures, and
 * stay on that one ficha: inventing them for the other five would put numbers
 * on screen that nothing backs.
 */

export const FICHA_CLIENT_ID = 'los-andes';

export const FICHA_HEALTH = {
  score: 92,
  verdict: 'Excelente',
  note: 'Sin riesgos relevantes detectados',
  bars: [
    { label: 'Uso de Verify', value: 96 },
    { label: 'Configuración', value: 100 },
    { label: 'Actividad de usuarios', value: 88 },
    { label: 'Estado de pagos', value: 100 },
  ],
};

export const FICHA_ECOSYSTEM = {
  activeCount: 4,
  totalCount: 7,
  active: ['Numerus Verify', 'Numerus Finanzas', 'Numerus Remuneraciones', 'ELEV Educación'],
  opportunities: ['ELEV Recaudación', 'Firmalink', 'Zentime'],
};

export const FICHA_FINANCE = {
  facturado: '36 UF',
  pagado: '36 UF',
  pendiente: '0 UF',
  pendienteNote: 'Al día',
  nextDate: '15 septiembre 2026',
  nextAmount: '6 UF · 4 colegios',
};
