// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { beats, drawParts, makerLeanings, partValue } from '../../src/sim/partDraw';
import { parts } from '../../src/sim/upgrades';

const FIGURES = [
  'psPct',
  'deltaKg',
  'deltaGrip',
  'deltaHandling',
  'deltaTraction',
  'tyreMm',
  'legalityCost',
] as const;

describe('drawing a career’s parts', () => {
  it('gives the same parts for the same seed', () => {
    expect(drawParts('a')).toEqual(drawParts('a'));
  });

  it('gives different careers different parts', () => {
    expect(drawParts('a')).not.toEqual(drawParts('b'));
  });

  it('gives each maker a leaning that changes something it makes, for any seed', async () => {
    const figure = {
      power: 'psPct',
      weight: 'deltaKg',
      handling: 'deltaHandling',
      legality: 'legalityCost',
      price: 'price',
    } as const;
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        for (const [maker, lean] of makerLeanings(seed))
          expect(parts.some((p) => p.supplierId === maker && p[figure[lean]] !== 0)).toBe(true);
      }),
      { numRuns: 50 },
    );
  });

  it('values every data part above zero', () => {
    for (const p of parts) expect(partValue(p)).toBeGreaterThan(0);
  });

  it('leaves no part beating another, for any seed', async () => {
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        const drawn = drawParts(seed);
        expect(drawn.some((a) => drawn.some((b) => a !== b && beats(a, b)))).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it('lets no cheaper lower-grade part match a higher grade, for any seed', async () => {
    const rank = { street: 0, sport: 1, race: 2 } as const;
    const more = ['psPct', 'deltaGrip', 'deltaHandling', 'deltaTraction', 'tyreMm'] as const;
    const less = ['deltaKg', 'legalityCost'] as const;
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        const drawn = drawParts(seed);
        const matched = drawn.flatMap((a) =>
          drawn
            .filter(
              (b) =>
                a.category === b.category &&
                rank[a.grade] < rank[b.grade] &&
                a.price <= b.price &&
                more.every((k) => a[k] >= b[k]) &&
                less.every((k) => a[k] <= b[k]),
            )
            .map((b) => `${a.id} matches ${b.id}`),
        );
        expect(matched).toEqual([]);
      }),
      { numRuns: 100 },
    );
  });

  it('keeps zeros at zero and stays within the spread and leaning', async () => {
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        drawParts(seed).forEach((p, i) => {
          const b = parts[i]!;
          expect(p.id).toBe(b.id);
          for (const k of FIGURES) {
            if (b[k] === 0) expect(p[k]).toBe(0);
            else expect(Math.abs(p[k] - b[k])).toBeLessThanOrEqual(Math.abs(b[k]) * 0.25 + 0.5);
          }
          expect(p.price).toBeGreaterThan(0);
        });
      }),
      { numRuns: 100 },
    );
  });

  it('keeps each maker’s race part above its street part, for any seed', async () => {
    await fc.assert(
      fc.property(fc.integer(), (seed) => {
        const by = new Map(
          drawParts(seed).map((p) => [`${p.supplierId}:${p.category}:${p.grade}`, p]),
        );
        for (const p of by.values()) {
          if (p.grade !== 'street') continue;
          const race = by.get(`${p.supplierId}:${p.category}:race`)!;
          expect(partValue(race)).toBeGreaterThan(partValue(p));
          expect(race.price).toBeGreaterThan(p.price);
        }
      }),
      { numRuns: 50 },
    );
  });
});
