// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/sim/rng';
import { flagRegions } from '../../src/sim/worldgen/data';
import { pickForeignNationality } from '../../src/sim/worldgen/names';

const AFTER_A_SPLIT = new Set(
  Object.values(flagRegions).flatMap((r) => Object.values(r.places).map((p) => p.key)),
);

describe('foreign garage flags', () => {
  it('are never a flag that only exists after a split, for any seed', async () => {
    await fc.assert(
      fc.property(fc.string(), (seed) => {
        const stream = createRng(seed).stream('test');
        const drawn = Array.from({ length: 2_000 }, () => pickForeignNationality(stream));
        expect(drawn.filter((code) => AFTER_A_SPLIT.has(code))).toEqual([]);
      }),
      { seed: 313, numRuns: 25 },
    );
  });
});
