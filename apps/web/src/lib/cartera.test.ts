import { describe, expect, it } from 'vitest';
import {
  auditState,
  auditSummary,
  COLEGIOS,
  colegiosOf,
  componentsFor,
  formatMilUf,
  formatUf,
  MONTHS,
  monthlySeries,
  SOSTENEDORES,
  sepTotal,
  sumComponents,
  totalOf,
} from './cartera';

/*
 * The CEO review asks that every total on screen add up to its parts, and that
 * the colegios of a selection sum to the aggregate view. These tests are that
 * rule, written down.
 */
describe('cartera demo — cuadratura', () => {
  it('every colegio belongs to a known sostenedor', () => {
    const ids = new Set(SOSTENEDORES.map((s) => s.id));
    for (const col of COLEGIOS) expect(ids.has(col.sostenedorId)).toBe(true);
  });

  it('RBD is unique', () => {
    expect(new Set(COLEGIOS.map((col) => col.rbd)).size).toBe(COLEGIOS.length);
  });

  it('a month total equals the sum of its components, and of its colegios', () => {
    for (const sostenedorId of [null, ...SOSTENEDORES.map((s) => s.id)]) {
      const colegios = colegiosOf(sostenedorId);
      const series = monthlySeries(colegios);
      MONTHS.forEach((_, m) => {
        const month = series[m];
        expect(month).toBeDefined();
        if (!month) return;
        const perColegio = colegios.reduce((acc, col) => acc + totalOf(componentsFor(col, m)), 0);
        expect(totalOf(month)).toBe(perColegio);
        expect(totalOf(month)).toBe(
          month.base +
            sepTotal(month) +
            month.pie +
            month.carreraDocente +
            month.gratuidad +
            (month.ficomAporte - month.ficomDescuento),
        );
      });
    }
  });

  it('the sostenedores add up to the whole cartera', () => {
    const whole = monthlySeries(colegiosOf(null));
    const parts = SOSTENEDORES.map((s) => monthlySeries(colegiosOf(s.id)));
    MONTHS.forEach((_, m) => {
      const summed = sumComponents(parts.map((p) => p[m]).filter((x) => x !== undefined));
      expect(summed).toEqual(whole[m]);
    });
  });

  it('audit states partition the colegios, and severities partition discrepancies', () => {
    for (const sostenedorId of [null, ...SOSTENEDORES.map((s) => s.id)]) {
      const s = auditSummary(colegiosOf(sostenedorId));
      expect(s.aprobadas + s.pendientes + s.enRevision + s.discrepancias).toBe(s.auditados);
      expect(s.criticas + s.moderadas).toBe(s.discrepancias);
    }
  });

  it('respects the regimen rules from the CEO review', () => {
    for (const col of COLEGIOS) {
      if (col.regimen === 'ficom') {
        expect(col.julio.gratuidad).toBe(0);
        expect(col.julio.sepPreferentes).toBe(0);
      } else {
        expect(col.julio.ficomAporte).toBe(0);
        expect(col.julio.ficomDescuento).toBe(0);
      }
    }
  });

  it('classifies without a verdict: unaudited colegios never count as discrepancies', () => {
    for (const col of COLEGIOS) {
      if (col.review === 'sin_auditar') expect(auditState(col)).toBe('sin_auditar');
    }
  });
});

describe('formatting', () => {
  it('formats tenths of UF with Chilean separators', () => {
    expect(formatUf(12_345)).toBe('1.234,5');
    expect(formatUf(-4_128)).toBe('−412,8');
    expect(formatUf(4_128, { sign: true })).toBe('+412,8');
    expect(formatMilUf(1_843_000)).toBe('184,3');
  });
});
