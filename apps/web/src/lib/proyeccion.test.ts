import { describe, expect, it } from 'vitest';
import { COLEGIOS, colegiosOf, PORTAL_SOSTENEDOR_ID } from './cartera';
import {
  COMPONENT_KEYS,
  DEFAULT_META,
  gapToMeta,
  HORIZON_MONTHS,
  INITIAL_SCENARIOS,
  projectScope,
  reliquidacionAbierta,
} from './proyeccion';

const [BASE, CONSERVADOR, OBJETIVO] = INITIAL_SCENARIOS;
const scope = colegiosOf(PORTAL_SOSTENEDOR_ID);

describe('proyección — cuadratura', () => {
  it('the parts add up to the total, whatever the scenario', () => {
    for (const scenario of INITIAL_SCENARIOS) {
      const p = projectScope(scope, scenario, true);
      const byComponent = COMPONENT_KEYS.reduce((sum, key) => sum + p.byComponent[key], 0);
      expect(p.monthly).toHaveLength(HORIZON_MONTHS.length);
      expect(p.monthly.reduce((a, b) => a + b, 0)).toBe(byComponent);
      expect(p.total).toBe(byComponent + p.reliquidacion);
      expect(p.colegios.reduce((sum, c) => sum + c.total, 0)).toBe(byComponent);
    }
  });

  it('a scope is the sum of its colegios', () => {
    const whole = projectScope(COLEGIOS, BASE as never, false);
    const parts = COLEGIOS.map((c) => projectScope([c], BASE as never, false).total);
    expect(whole.total).toBe(parts.reduce((a, b) => a + b, 0));
  });

  it('is deterministic', () => {
    expect(projectScope(scope, BASE as never, true)).toEqual(
      projectScope(scope, BASE as never, true),
    );
  });
});

describe('proyección — sentido de los escenarios', () => {
  it('conservador < base < objetivo, in financing, matrícula and attendance', () => {
    const [c, b, o] = [CONSERVADOR, BASE, OBJETIVO].map((s) =>
      projectScope(scope, s as never, false),
    );
    expect(c?.total).toBeLessThan(b?.total ?? 0);
    expect(b?.total).toBeLessThan(o?.total ?? 0);
    expect(c?.matricula).toBeLessThan(b?.matricula ?? 0);
    expect(c?.asistencia).toBeLessThan(b?.asistencia ?? 0);
    expect(o?.asistencia).toBeGreaterThan(b?.asistencia ?? 0);
  });

  it('the reliquidación is added once, and only when included', () => {
    const withIt = projectScope(scope, BASE as never, true);
    const without = projectScope(scope, BASE as never, false);
    expect(withIt.total - without.total).toBe(reliquidacionAbierta(scope));
  });

  it('reaching the goal is never worth less than staying below it', () => {
    for (const col of scope) {
      expect(gapToMeta(col, BASE as never, DEFAULT_META)).toBeGreaterThanOrEqual(0);
    }
  });
});
