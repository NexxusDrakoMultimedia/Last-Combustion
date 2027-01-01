// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { createRng } from './rng';
import { parts, type PartData } from './upgrades';
import { upgradeBalance } from './worldgen/data';

const { spread, leaning, rates } = upgradeBalance.draw;

const LEANINGS = ['power', 'weight', 'handling', 'legality', 'price'] as const;
type Leaning = (typeof LEANINGS)[number];
const LEANS_ON = {
  power: 'psPct',
  weight: 'deltaKg',
  handling: 'deltaHandling',
  legality: 'legalityCost',
  price: 'price',
} as const;

/** Figures where more is better, and where less is better. */
const MORE = ['psPct', 'deltaGrip', 'deltaHandling', 'deltaTraction', 'tyreMm'] as const;
const LESS = ['deltaKg', 'legalityCost'] as const;

/** What a part's figures are worth together, at the exchange rates in the balance data. */
export function partValue(p: PartData): number {
  return [...MORE, ...LESS].reduce((sum, k) => sum + rates[k] * p[k], 0);
}

const GRADE_RANK = { street: 0, sport: 1, race: 2 } as const;

/**
 * Whether a part makes another of its category pointless: at least as good in every figure for no
 * more. Within a grade it must also be better in one figure; a lower grade only has to match.
 */
export function beats(a: PartData, b: PartData): boolean {
  if (a.category !== b.category || a.price > b.price) return false;
  if (GRADE_RANK[a.grade] > GRADE_RANK[b.grade]) return false;
  if (MORE.some((k) => a[k] < b[k]) || LESS.some((k) => a[k] > b[k])) return false;
  if (a.grade !== b.grade) return true;
  return MORE.some((k) => a[k] > b[k]) || LESS.some((k) => a[k] < b[k]);
}

const to3 = (n: number) => Math.round(n * 1000) / 1000;
const toTen = (n: number) => Math.max(10, Math.round(n / 10) * 10);

function draw(seed: string | number, base: PartData, favours: Leaning): PartData {
  const rng = createRng(seed).stream(`parts:draw:${base.id}`);
  const steps = Math.round(spread * 1000);
  const vary = (n: number) => n * (1 + rng.int(-steps, steps) / 1000);
  // Every figure draws, zero or not, so adding a figure to one part does not move the others.
  const p: PartData = {
    ...base,
    psPct: vary(base.psPct),
    deltaKg: vary(base.deltaKg),
    deltaGrip: vary(base.deltaGrip),
    deltaHandling: vary(base.deltaHandling),
    deltaTraction: vary(base.deltaTraction),
    tyreMm: vary(base.tyreMm),
    legalityCost: vary(base.legalityCost),
  };
  if (favours === 'power') p.psPct *= 1 + leaning;
  if (favours === 'weight') p.deltaKg *= p.deltaKg < 0 ? 1 + leaning : 1 - leaning;
  if (favours === 'handling') p.deltaHandling *= 1 + leaning;
  if (favours === 'legality') p.legalityCost *= 1 - leaning;
  p.psPct = to3(p.psPct);
  p.deltaGrip = to3(p.deltaGrip);
  p.deltaHandling = to3(p.deltaHandling);
  p.deltaTraction = to3(p.deltaTraction);
  p.deltaKg = Math.round(p.deltaKg) || 0;
  p.tyreMm = Math.round(p.tyreMm);
  p.legalityCost = Math.max(0, Math.round(p.legalityCost));
  const discount = favours === 'price' ? 1 - leaning : 1;
  p.price = toTen((base.price * discount * partValue(p)) / partValue(base));
  return p;
}

/** Each maker's leaning for a career, picked among the figures it actually makes parts with. */
export function makerLeanings(
  seed: string | number,
  base: readonly PartData[] = parts,
): Map<string, Leaning> {
  const rng = createRng(seed);
  return new Map(
    [...new Set(base.map((p) => p.supplierId))].map((maker) => {
      const own = base.filter((p) => p.supplierId === maker);
      const open = LEANINGS.filter((l) => own.some((p) => p[LEANS_ON[l]] !== 0));
      return [maker, rng.stream(`parts:leaning:${maker}`).pick(open)];
    }),
  );
}

/**
 * A career's parts: the data's, each figure varied from the seed, each maker leaning one way, and
 * the price following what was drawn. No part is left beating another of its
 * category and grade, and no lower grade matches a higher one for the same money.
 */
export function drawParts(seed: string | number, base: readonly PartData[] = parts): PartData[] {
  const favours = makerLeanings(seed, base);
  const drawn = base.map((p) => draw(seed, p, favours.get(p.supplierId)!));
  // Prices only rise, and nothing can beat its way back round to itself, so this settles.
  let changed = true;
  while (changed) {
    changed = false;
    for (const a of drawn) {
      for (const b of drawn) {
        if (a !== b && beats(a, b)) {
          a.price = b.price + 10;
          changed = true;
        }
      }
    }
  }
  return drawn;
}
