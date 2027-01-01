// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { drawCarModels, factorySpec } from '../../src/sim/carDraw';
import { equalizerMm } from '../../src/sim/equalizer';
import { carModels } from '../../src/sim/worldgen/data';

describe('drawing a career’s cars', () => {
  it('gives the same figures for the same seed', () => {
    expect(drawCarModels('a')).toEqual(drawCarModels('a'));
  });

  it('gives different careers different models', () => {
    expect(drawCarModels('a')).not.toEqual(drawCarModels('b'));
  });

  it('moves one of power, weight or price per maker, the same way for all its models', async () => {
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        const moved = new Map<string, Set<string>>();
        drawCarModels(seed).forEach((m, i) => {
          const base = carModels[i]!;
          expect(m.id).toBe(base.id);
          if (base.tier === 'unique') return;
          const changed = [
            m.ps > base.ps ? 'power' : '',
            m.kerbKg < base.kerbKg ? 'weight' : '',
            m.priceNew < base.priceNew ? 'price' : '',
          ].filter(Boolean);
          expect(changed).toHaveLength(1);
          expect(m.ps).toBeGreaterThanOrEqual(base.ps);
          expect(m.kerbKg).toBeLessThanOrEqual(base.kerbKg);
          if (m.kerbKg < base.kerbKg)
            expect(m.maxTyreMm).toBeLessThanOrEqual(equalizerMm(m.kerbKg, m.layout));
          const seen = moved.get(m.manufacturerId) ?? new Set<string>();
          moved.set(m.manufacturerId, seen.add(changed[0]!));
        });
        for (const kinds of moved.values()) expect(kinds.size).toBe(1);
      }),
      { numRuns: 50 },
    );
  });

  it('keeps a model year within the spread, with one answer for one model and year', async () => {
    await fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 1990, max: 2080 }), (seed, year) => {
        const model = carModels.find((m) => m.tier !== 'unique')!;
        const spec = factorySpec(seed, model, year);
        expect(factorySpec(seed, model, year)).toEqual(spec);
        expect(Math.abs(spec.ps - model.ps)).toBeLessThanOrEqual(model.ps * 0.02 + 0.5);
        expect(Math.abs(spec.kerbKg - model.kerbKg)).toBeLessThanOrEqual(model.kerbKg * 0.02 + 0.5);
      }),
    );
  });

  it('differs between model years', () => {
    const model = carModels.find((m) => m.tier !== 'unique')!;
    const years = [2028, 2029, 2030, 2031, 2032].map((y) => factorySpec('a', model, y));
    expect(new Set(years.map((s) => `${s.ps}:${s.kerbKg}`)).size).toBeGreaterThan(1);
  });

  it('leaves the unique tier alone', () => {
    const i = carModels.findIndex((m) => m.tier === 'unique');
    const model = carModels[i]!;
    expect(drawCarModels('a')[i]).toEqual(model);
    expect(factorySpec('a', model, 2031)).toEqual({ ps: model.ps, kerbKg: model.kerbKg });
  });
});
