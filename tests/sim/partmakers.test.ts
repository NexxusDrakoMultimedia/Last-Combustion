// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { describe, expect, it } from 'vitest';
import names from '../../data/names/cars.json';
import { TIER_ORDER } from '../../src/sim/companies';
import { parts, partSuppliers, type PartData } from '../../src/sim/upgrades';

const CATEGORIES = [...new Set(parts.map((p) => p.category))];
const GRADES = ['street', 'sport', 'race'] as const;

/** Every number of a part, turned so that higher is better. */
const merits = (p: PartData): number[] => [
  p.psPct,
  -p.deltaKg,
  p.deltaGrip,
  p.deltaHandling,
  p.deltaTraction,
  p.tyreMm,
  -p.legalityCost,
];

describe('part makers', () => {
  it('gives every category five makers, four of them open to any garage', () => {
    expect(CATEGORIES).toHaveLength(10);
    for (const category of CATEGORIES) {
      const makers = partSuppliers.filter((s) => s.categories.includes(category));
      expect(makers, category).toHaveLength(5);
      expect(makers.filter((s) => s.minPrestige === 0)).toHaveLength(4);
      for (const s of makers) expect(TIER_ORDER).toContain(s.tier);
    }
  });

  it('sells three grades from every maker in each category it serves', () => {
    for (const s of partSuppliers)
      for (const category of s.categories)
        expect(
          parts.filter((p) => p.supplierId === s.id && p.category === category).map((p) => p.grade),
          `${s.id} ${category}`,
        ).toEqual([...GRADES]);
    expect(parts).toHaveLength(150);
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
  });

  it('keeps the first thirty parts and six makers where saves expect them', () => {
    expect(partSuppliers.slice(0, 6).map((s) => s.id)).toEqual([
      'outback-racing',
      'kobato-works',
      'stahlwerk-dynamik',
      'pista-corsa',
      'nordvik-light',
      'gridline',
    ]);
    expect(parts[0]!.id).toBe('engine-street');
    expect(parts[29]!.id).toBe('wheels-race');
  });

  it('never sells a part that beats another in every number for the same price or less', () => {
    for (const a of parts)
      for (const b of parts) {
        if (a === b || a.category !== b.category || a.grade !== b.grade || a.price > b.price)
          continue;
        const pairs = merits(a).map((x, i) => [x, merits(b)[i]!] as const);
        const dominates = pairs.every(([x, y]) => x >= y) && pairs.some(([x, y]) => x > y);
        expect(dominates, `${a.id} beats ${b.id}`).toBe(false);
      }
  });

  it('uses no maker name that is on the deny list', () => {
    const deny = new Set(names.denyNames.map((n) => n.toLowerCase()));
    for (const s of partSuppliers)
      for (const word of s.name.toLowerCase().split(/\s+/))
        expect(deny.has(word), s.name).toBe(false);
  });
});
