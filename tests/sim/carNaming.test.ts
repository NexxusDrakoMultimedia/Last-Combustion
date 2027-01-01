// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { nameCars } from '../../src/sim/carNaming';
import { carModels, carNameLists, denyCarNames, manufacturers } from '../../src/sim/worldgen/data';

const deny = [...denyCarNames].map((n) => n.toLowerCase());
const unique = carModels.filter((m) => m.tier === 'unique');

describe('car names from the seed', () => {
  it('are the same for the same seed and differ between seeds', async () => {
    await fc.assert(
      fc.property(fc.string(), (seed) => {
        expect(nameCars(seed)).toEqual(nameCars(seed));
      }),
      { numRuns: 20 },
    );
    expect([...nameCars('a').models.values()]).not.toEqual([...nameCars('b').models.values()]);
  });

  it('name every maker and model once, clear of the deny list', async () => {
    await fc.assert(
      fc.property(fc.string(), (seed) => {
        const { makers, models } = nameCars(seed);
        for (const names of [[...makers.values()], [...models.values()]])
          expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length);
        expect(makers.size).toBe(manufacturers.length);
        expect(models.size).toBe(carModels.length);
        const kept = new Set(unique.flatMap((m) => [m.id, m.manufacturerId]));
        for (const [id, name] of [...makers, ...models]) {
          if (kept.has(id)) continue;
          for (const word of name.toLowerCase().split(/[\s-]+/))
            expect(deny, name).not.toContain(word);
        }
        for (const model of carModels.filter((m) => m.tier !== 'unique'))
          expect(models.get(model.id)!.startsWith(`${makers.get(model.manufacturerId)!} `)).toBe(
            true,
          );
      }),
      { numRuns: 100 },
    );
  });

  it('keep the names of the unique model and its maker', () => {
    const { makers, models } = nameCars('any');
    for (const m of unique) {
      expect(models.get(m.id)).toBe(m.name);
      expect(makers.get(m.manufacturerId)).toBe(
        manufacturers.find((f) => f.id === m.manufacturerId)!.name,
      );
    }
  });

  it('has word lists with room to spare for every country', () => {
    const combos = (list: { patterns: string[]; words: Record<string, string[]> }) =>
      list.patterns.reduce(
        (sum, p) =>
          sum +
          [...p.matchAll(/\{(\w+)\}/g)].reduce((n, [, key]) => n * list.words[key!]!.length, 1),
        0,
      );
    // A model name carries its maker's, so it only has to differ among that maker's own.
    for (const country of new Set(manufacturers.map((m) => m.homeCountry))) {
      const lists = carNameLists[country]!;
      const makers = manufacturers.filter((m) => m.homeCountry === country);
      const models = carModels.filter((m) => makers.some((f) => f.id === m.manufacturerId));
      expect(combos(lists.maker), country).toBeGreaterThanOrEqual(makers.length * 20);
      expect(combos(lists.model), country).toBeGreaterThanOrEqual(models.length * 4);
    }
  });

  it('holds no word the review found to be a real car, brand or surname, or a rude name', () => {
    const banned = [
      'rafale',
      'tourbillon',
      'skylark',
      'rapier',
      'tempest',
      'wayfarer',
      'baleno',
      'maverick',
      'cyclone',
      'harrier',
      'longhorn',
      'blacktop',
      'skyjack',
      'aubade',
      'inazuma',
      'hibiki',
      'mirae',
      'blitzer',
      'falken',
      'colt',
      'ossa',
    ];
    const words = Object.values(carNameLists).flatMap((lists) =>
      [lists.maker, lists.model].flatMap((l) => Object.values(l.words).flat()),
    );
    for (const word of words) expect(banned).not.toContain(word.toLowerCase());
    const makers = Object.values(carNameLists).flatMap((l) =>
      l.maker.words.head!.flatMap((head) =>
        l.maker.words.tail!.map((t) => (head + t).toLowerCase()),
      ),
    );
    for (const name of makers)
      expect(name).not.toMatch(
        /fart|saliva|belova|serova|fiorenza|holgate|margate|jettstar|talbolt|barcrest/,
      );
  });
});
