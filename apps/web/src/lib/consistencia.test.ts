import { describe, expect, it } from 'vitest';
import {
  attendancePermille,
  COLEGIOS,
  type ComponentKey,
  colegiosOf,
  componentAmount,
  componentDifference,
  cursoPermille,
  netDifference,
  PORTAL_SOSTENEDOR_ID,
  SOSTENEDORES,
  sumComponents,
  totalOf,
} from './cartera';
import { ELEV_AVERAGES, SIGE_PAYMENT_ORDERS } from './demo-data';
import { buildSubvencionScreen } from './subvencion-builder';

const KEYS: readonly ComponentKey[] = [
  'Base',
  'SEP',
  'PIE',
  'Carrera Docente',
  'Gratuidad',
  'FICOM',
];

/** Every reading scope a screen can be in: the cartera, each sostenedor, each colegio. */
const SCOPES = [
  COLEGIOS,
  ...SOSTENEDORES.map((s) => colegiosOf(s.id)),
  ...COLEGIOS.map((col) => [col]),
];

/*
 * The screens agree because they read the same rows. These tests pin the
 * identities that make that true, so a change to one screen cannot quietly
 * make it disagree with the others.
 */
describe('las pantallas concuerdan', () => {
  it('Mi Financiamiento: the six components add up to the Resumen total', () => {
    for (const colegios of SCOPES) {
      const j = sumComponents(colegios.map((col) => col.julio));
      expect(KEYS.reduce((acc, key) => acc + componentAmount(j, key), 0)).toBe(totalOf(j));
    }
  });

  it('Mi Financiamiento: per-component differences add up to the net difference', () => {
    for (const colegios of SCOPES) {
      expect(KEYS.reduce((acc, key) => acc + componentDifference(colegios, key), 0)).toBe(
        netDifference(colegios),
      );
    }
  });

  it('Asistencia: a colegio’s figure is its courses’ Σ/Σ, and a one-colegio scope shows it', () => {
    for (const col of COLEGIOS) {
      expect(col.asistenciaReal).toBe(cursoPermille(col.cursos, 'real'));
      expect(attendancePermille([col], 'real')).toBe(col.asistenciaReal);
      expect(attendancePermille([col], 'sige')).toBe(col.asistenciaSige);
    }
  });

  it('subvención screens: the per-colegio table has one row per colegio in scope', () => {
    for (const colegios of SCOPES) {
      for (const slug of [
        'base',
        'sep',
        'pie',
        'carrera-docente',
        'gratuidad',
        'ficom',
        'otros',
      ] as const) {
        expect(buildSubvencionScreen(slug, colegios).bySchool.rows).toHaveLength(colegios.length);
      }
    }
  });

  it('Portal integrations list only the Portal’s own colegios', () => {
    const own = new Set(colegiosOf(PORTAL_SOSTENEDOR_ID).map((col) => col.rbd));
    for (const row of [...SIGE_PAYMENT_ORDERS, ...ELEV_AVERAGES])
      expect(own.has(row.rbd)).toBe(true);
    expect(SIGE_PAYMENT_ORDERS).toHaveLength(own.size);
  });
});
