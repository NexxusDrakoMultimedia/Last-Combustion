// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { describe, expect, it } from 'vitest';
import { carModels, denyCarNames, manufacturers } from '../../src/sim/worldgen/data';

/** True when `entry` (one word or several) stands as whole words inside `name`. */
const holds = (name: string, entry: string) =>
  ` ${name.toLowerCase()} `.includes(` ${entry.toLowerCase()} `);

const denied = (name: string) => [...denyCarNames].filter((entry) => holds(name, entry));

describe('car and maker names', () => {
  it('puts no denied name on a shipped model', () => {
    const found = carModels.map((m) => [m.name, denied(m.name)]).filter(([, hits]) => hits!.length);
    expect(found).toEqual([]);
  });

  it('puts no denied name on a shipped maker', () => {
    expect(manufacturers.flatMap((m) => denied(m.name))).toEqual([]);
  });
});
