// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { equalizerMm } from './equalizer';
import { createRng } from './rng';
import { carDraw, carModels } from './worldgen/data';
import type { CarModelData } from './worldgen/types';

const LEANINGS = ['power', 'weight', 'price'] as const;

/**
 * A career's car models: the data's, with each maker leaning toward power, low weight or a lower
 * price across all it makes. The unique tier keeps its figures.
 */
export function drawCarModels(
  seed: string | number,
  base: readonly CarModelData[] = carModels,
): CarModelData[] {
  const rng = createRng(seed);
  return base.map((m) => {
    if (m.tier === 'unique') return { ...m };
    const lean = rng.stream(`cars:leaning:${m.manufacturerId}`).pick(LEANINGS);
    if (lean === 'power') return { ...m, ps: Math.round(m.ps * (1 + carDraw.leaning.power)) };
    if (lean === 'price')
      return {
        ...m,
        priceNew: Math.round((m.priceNew * (1 - carDraw.leaning.price)) / 100) * 100,
      };
    const kerbKg = Math.round(m.kerbKg * (1 - carDraw.leaning.weight));
    // A lighter car has a narrower legal tyre; the database holds the model to this formula.
    return { ...m, kerbKg, maxTyreMm: equalizerMm(kerbKg) };
  });
}

/**
 * The factory power and weight of one model year. The same career, model and year always give the
 * same car; a newer year is not always the better one.
 */
export function factorySpec(
  seed: string | number,
  model: { id: string; tier: string; ps: number; kerbKg: number },
  year: number,
): { ps: number; kerbKg: number } {
  if (model.tier === 'unique') return { ps: model.ps, kerbKg: model.kerbKg };
  const rng = createRng(seed).stream(`cars:year:${model.id}:${year}`);
  const steps = Math.round(carDraw.yearSpread * 1000);
  const vary = (n: number) => Math.round(n * (1 + rng.int(-steps, steps) / 1000));
  return { ps: vary(model.ps), kerbKg: vary(model.kerbKg) };
}
