// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { drawFromMarket, onMarket, retireAgeFor } from '../../src/sim/jobs';

const left = (over: Partial<{ reason: string | null; leftYear: number; age: number }> = {}) => ({
  reason: 'fired' as string | null,
  leftYear: 2031,
  age: 40,
  ...over,
});

describe('the job market', () => {
  it('keeps someone who was let go for two full seasons, then they retire', () => {
    expect(onMarket('mechanic', left(), 2031)).toBe(true);
    expect(onMarket('mechanic', left(), 2032)).toBe(true);
    expect(onMarket('mechanic', left(), 2033)).toBe(true);
    // Left in 2031: out of work for all of 2032 and 2033, retired when 2034 begins.
    expect(onMarket('mechanic', left(), 2034)).toBe(false);
  });

  it('is closed to the retired, the dead and the poached, and to anyone at retirement age', () => {
    for (const reason of ['retired', 'died', 'poached'])
      expect(onMarket('executive', left({ reason }), 2031), reason).toBe(false);
    for (const kind of ['mechanic', 'executive'] as const) {
      expect(onMarket(kind, left({ age: retireAgeFor(kind) - 1 }), 2031)).toBe(true);
      expect(onMarket(kind, left({ age: retireAgeFor(kind) }), 2031)).toBe(false);
    }
  });

  it('takes anyone else who left for a reason that is not final: let go, quit, or a contract that ended', () => {
    for (const reason of ['fired', 'quit', 'dismissed', 'contract', null])
      expect(onMarket('executive', left({ reason }), 2031), String(reason)).toBe(true);
  });
});

const pool = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `P${i}` }));

describe('drawing from the job market', () => {
  it('draws at most the number asked, without repeats, by name, the same for the same seed', async () => {
    await fc.assert(
      fc.property(fc.string(), fc.integer({ min: 0, max: 10 }), (seed, n) => {
        const some = pool.slice(0, n);
        const got = drawFromMarket(seed, 'k', some, () => 0, 3);
        expect(got.length).toBe(Math.min(3, n));
        expect(new Set(got.map((p) => p.id)).size).toBe(got.length);
        expect(got.map((p) => p.name)).toEqual(got.map((p) => p.name).sort());
        expect(drawFromMarket(seed, 'k', some, () => 0, 3)).toEqual(got);
      }),
    );
  });

  it('keeps the others when someone not drawn leaves the pool', () => {
    const got = drawFromMarket('s', 'k', pool, () => 0, 3);
    const gone = pool.find((p) => !got.some((g) => g.id === p.id))!;
    const rest = pool.filter((p) => p !== gone);
    expect(drawFromMarket('s', 'k', rest, () => 0, 3)).toEqual(got);
  });
});
