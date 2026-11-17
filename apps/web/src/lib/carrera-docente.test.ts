import { describe, expect, it } from 'vitest';
import { carreraDocenteDuf, dotacionFor, sumDotaciones, TRAMOS } from './carrera-docente';
import { COLEGIOS, matriculaOf } from './cartera';

describe('carrera docente — dotación derivada', () => {
  it('the tramos and the ones in proceso add up to the teachers in the system', () => {
    for (const matricula of [0, 1, 37, 280, 612, 1842]) {
      const d = dotacionFor(matricula);
      const tramos = TRAMOS.reduce((sum, t) => sum + d.porTramo[t.key], 0);
      expect(tramos + d.enProceso).toBe(d.docentes);
    }
  });

  it('the total is Σ unit × teachers and leaves out those still in proceso', () => {
    const d = dotacionFor(612);
    expect(d.totalDuf).toBe(TRAMOS.reduce((sum, t) => sum + d.porTramo[t.key] * t.unitDuf, 0));
    expect(carreraDocenteDuf(612)).toBe(d.totalDuf);
  });

  it('is deterministic and grows with matrícula', () => {
    expect(dotacionFor(500)).toEqual(dotacionFor(500));
    expect(dotacionFor(800).totalDuf).toBeGreaterThan(dotacionFor(400).totalDuf);
  });

  it('a cartera is the sum of its colegios, and each colegio carries its amount in julio', () => {
    const parts = COLEGIOS.map((col) => dotacionFor(matriculaOf([col])));
    expect(sumDotaciones(parts).totalDuf).toBe(parts.reduce((s, d) => s + d.totalDuf, 0));
    for (const col of COLEGIOS) {
      expect(col.julio.carreraDocente).toBe(carreraDocenteDuf(matriculaOf([col])));
    }
  });
});
