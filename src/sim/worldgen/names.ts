// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { RandomStream } from '../rng';
import { generateName } from '../names/generate';
import {
  HOST_COUNTRY,
  balance,
  carCategories,
  denyCarNames,
  excludedFlags,
  flagNames,
  flagRegions,
  garageThemes,
  nameLists,
  nicknameThemes,
  places,
} from './data';

export function pickNationality(rng: RandomStream): string {
  const codes = Object.keys(nameLists.nationalityWeights);
  // Now and then a nation is chosen with no weighting at all, from every nation we have names for.
  if (rng.chance(nameLists.wildcardNationShare))
    return rng.pick(Object.keys(nameLists.byNationality));
  return rng.weighted(
    codes,
    codes.map((code) => nameLists.nationalityWeights[code] as number),
  );
}

/** Flags that come into use only when their region splits away, so no new garage can fly them. */
const SPLIT_FLAGS = new Set(
  Object.values(flagRegions).flatMap((r) => Object.values(r.places).map((p) => p.key)),
);

/** Every flag a garage may fly except the host country's, for the foreign wildcard. */
const WILDCARD_FLAGS = Object.keys(flagNames)
  .filter((code) => code !== HOST_COUNTRY && !excludedFlags.has(code) && !SPLIT_FLAGS.has(code))
  .sort();

/** A nationality other than the host country, weighted the same way, for a garage that flies a foreign flag. */
export function pickForeignNationality(rng: RandomStream): string {
  const codes = Object.keys(nameLists.nationalityWeights).filter((c) => c !== HOST_COUNTRY);
  // Now and then the flag is chosen with no weighting at all, from every flag there is. A nation we have
  // no name lists for gets Australian-style names for now (more lists are planned).
  if (rng.chance(balance.garage.foreignWildcardShare)) return rng.pick(WILDCARD_FLAGS);
  return rng.weighted(
    codes,
    codes.map((code) => nameLists.nationalityWeights[code] as number),
  );
}

const DENY_FULL = new Set(nameLists.denyFullNames.map((n) => n.toLowerCase()));
const DENY_WORDS = new Set(nameLists.denyWords.map((w) => w.toLowerCase()));

/**
 * Whether a name is one the game will not generate: the name of an infamous person, or a name with an
 * offensive word as a part. A name that happens to match a real person who is not on the list is fine.
 */
export function isOffensiveName(name: string): boolean {
  const lower = name.toLowerCase();
  if (DENY_FULL.has(lower)) return true;
  return lower.split(/[\s-]+/).some((part) => DENY_WORDS.has(part));
}

/** A person's name from a nationality's pools that is not an offensive one. */
export function personName(
  rng: RandomStream,
  nationality: string,
  gender: 'male' | 'female',
): string {
  const pools = nameLists.byNationality[nationality];
  if (!pools) throw new Error(`No name lists for nationality "${nationality}"`);
  for (;;) {
    const name = `${rng.pick(gender === 'male' ? pools.male : pools.female)} ${rng.pick(pools.surnames)}`;
    if (!isOffensiveName(name)) return name;
  }
}

export function surname(rng: RandomStream, nationality: string): string {
  const pools = nameLists.byNationality[nationality];
  if (!pools) throw new Error(`No name lists for nationality "${nationality}"`);
  return rng.pick(pools.surnames);
}

/** A garage name from a random theme (heritage, engineering, animals, places and so on) that has not been used yet. */
export function garageName(
  rng: RandomStream,
  nationality: string,
  used: Set<string>,
  /** The town or city the garage is from: a name that carries a place carries this one. */
  home?: string,
): string {
  const regional = PLACES_BY_COUNTRY.get(nationality);
  const pool = regional ?? places;
  return generateName(
    rng,
    garageThemes,
    {
      surname: () => surname(rng, nationality),
      place: () => home ?? rng.pick(pool).name,
    },
    { used },
  ).name;
}

/**
 * The nations whose name lists have this person's name: both the given name and the surname if any
 * do, otherwise any with the surname. Empty when none does.
 */
export function nationsOfName(name: string): string[] {
  const space = name.indexOf(' ');
  const first = space < 0 ? name : name.slice(0, space);
  const last = space < 0 ? '' : name.slice(space + 1).split('-')[0]!;
  const both: string[] = [];
  const family: string[] = [];
  for (const [code, pools] of Object.entries(nameLists.byNationality)) {
    if (!pools.surnames.includes(last)) continue;
    family.push(code);
    if (pools.male.includes(first) || pools.female.includes(first)) both.push(code);
  }
  return both.length > 0 ? both : family;
}

/** The words of a name that are family names of a nation, leaving out the words of a place the name carries. */
export function surnamesInName(name: string, nationality: string): string[] {
  const pools = nameLists.byNationality[nationality];
  if (!pools) return [];
  const known = new Set(pools.surnames);
  const place = placeInName(name)?.name ?? '';
  const inPlace = new Set(place.split(/[^\p{L}]+/u));
  const words = name.split(/[^\p{L}'’]+/u).filter((w) => w.length > 1);
  return [...new Set(words.filter((w) => known.has(w) && !inPlace.has(w)))];
}

/**
 * The surname a garage's owners share, if its name carries a family name: the one name, or when it
 * carries two or more, one of them or a double-barrelled pair, chosen from the seed. Undefined when
 * the name carries no family name.
 */
export function ownerSurname(
  rng: RandomStream,
  name: string,
  nationality: string,
): string | undefined {
  const found = surnamesInName(name, nationality);
  if (found.length === 0) return undefined;
  if (found.length === 1) return found[0];
  if (rng.chance(1 / 3)) return found.slice(0, 2).join('-');
  return rng.pick(found);
}

const PLACES_LONGEST_FIRST = [...places].sort((a, b) => b.name.length - a.name.length);

/** The listed places of each country, in list order (a country with none is not in the map). */
const PLACES_BY_COUNTRY = new Map<string, (typeof places)[number][]>();
for (const place of places) {
  const list = PLACES_BY_COUNTRY.get(place.country) ?? [];
  list.push(place);
  PLACES_BY_COUNTRY.set(place.country, list);
}

/** Each place name, mapped to the place that comes first when the longest names are tried first. */
const PLACE_BY_NAME = new Map<string, (typeof places)[number]>();
for (const place of PLACES_LONGEST_FIRST)
  if (!PLACE_BY_NAME.has(place.name)) PLACE_BY_NAME.set(place.name, place);

const isLetter = (ch: string | undefined): boolean => ch !== undefined && /\p{L}/u.test(ch);

/**
 * The place a garage name carries, if it has one in it ("Mount Barker Coast Tuning" carries Mount
 * Barker): the longest place name that stands as whole words in the name. A garage named for a place
 * is from that place, so its flag and headquarters follow it. It tries each stretch of the name that
 * starts and ends at a word edge against a table of the place names, so the list can be long.
 */
export function placeInName(name: string): (typeof places)[number] | undefined {
  let best: (typeof places)[number] | undefined;
  for (let i = 0; i < name.length; i++) {
    if (i > 0 && isLetter(name[i - 1])) continue;
    for (let j = name.length; j > i; j--) {
      if (isLetter(name[j])) continue;
      const found = PLACE_BY_NAME.get(name.slice(i, j));
      if (found && (!best || found.name.length > best.name.length)) best = found;
    }
  }
  return best;
}

/** A model name for a car of a category (hypercar, supercar, jdm, sports, domestic or other). */
export function carModelName(rng: RandomStream, category: string, used: Set<string>): string {
  const theme = carCategories[category] ?? carCategories.other;
  if (!theme) throw new Error(`There are no car names for "${category}"`);
  return generateName(rng, { [category]: theme }, {}, { used, deny: denyCarNames }).name;
}

/** The nickname themes that suit a driver, most fitting first (the way a driver races sets their handle). */
export function nicknameThemesFor(driver: {
  homeRoadType: string;
  wetSkill: number;
  racecraft: number;
  consistency: number;
  age: number;
}): string[] {
  const themes: string[] = [driver.homeRoadType];
  if (driver.wetSkill >= 70) themes.push('wet');
  if (driver.racecraft >= 70) themes.push('aggressive');
  if (driver.consistency >= 70) themes.push('smooth');
  if (driver.age >= 38) themes.push('veteran');
  if (driver.age <= 22) themes.push('rookie');
  return themes;
}

/** A nickname such as "The Midnight Ghost", from the themes that suit a driver. */
export function nickname(
  rng: RandomStream,
  themeIds: readonly string[],
  used: Set<string>,
): string {
  const only = themeIds.filter((id) => id in nicknameThemes);
  return generateName(
    rng,
    nicknameThemes,
    { place: () => rng.pick(places).name },
    { used, only: only.length > 0 ? only : undefined },
  ).name;
}
