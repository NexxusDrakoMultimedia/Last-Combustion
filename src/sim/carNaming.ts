// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { createRng, type RandomStream } from './rng';
import {
  carModels,
  carNameLists,
  denyCarNames,
  manufacturers,
  type CarNameList,
} from './worldgen/data';

export interface CarNames {
  /** Maker names by the maker's stable id. */
  makers: Map<string, string>;
  /** Full model names (maker, then model) by the model's stable id. */
  models: Map<string, string>;
}

const deny = new Set([...denyCarNames].map((n) => n.toLowerCase()));

/** A name from the list that is not taken and not on the deny list; `taken` gains it. */
function draw(rng: RandomStream, list: CarNameList, taken: Set<string>, prefix: string): string {
  for (let attempt = 0; attempt < 1000; attempt++) {
    const own = rng
      .pick(list.patterns)
      .replace(/\{(\w+)\}/g, (_, key: string) => rng.pick(list.words[key]!));
    const name = prefix + own;
    const clear = own
      .toLowerCase()
      .split(/[\s-]+/)
      .every((word) => !deny.has(word));
    if (clear && !taken.has(name.toLowerCase())) {
      taken.add(name.toLowerCase());
      return name;
    }
  }
  throw new Error('The car name lists are too small.');
}

/**
 * The names a career gives its car makers and models, each drawn from its own stream of the seed in
 * the sound of the maker's home country. The unique tier's models, and their makers, keep the names
 * in the data.
 */
export function nameCars(seed: string): CarNames {
  const root = createRng(seed);
  const unique = carModels.filter((m) => m.tier === 'unique');
  const keptMakers = new Set(unique.map((m) => m.manufacturerId));
  const makers = new Map<string, string>();
  const models = new Map<string, string>();
  const takenMakers = new Set(
    manufacturers.filter((m) => keptMakers.has(m.id)).map((m) => m.name.toLowerCase()),
  );
  const takenModels = new Set(unique.map((m) => m.name.toLowerCase()));

  for (const m of manufacturers)
    makers.set(
      m.id,
      keptMakers.has(m.id)
        ? m.name
        : draw(
            root.stream(`names:manufacturer:${m.id}`),
            carNameLists[m.homeCountry]!.maker,
            takenMakers,
            '',
          ),
    );
  const country = new Map(manufacturers.map((m) => [m.id, m.homeCountry]));
  for (const m of carModels)
    models.set(
      m.id,
      m.tier === 'unique'
        ? m.name
        : draw(
            root.stream(`names:model:${m.id}`),
            carNameLists[country.get(m.manufacturerId)!]!.model,
            takenModels,
            `${makers.get(m.manufacturerId)!} `,
          ),
    );
  return { makers, models };
}
