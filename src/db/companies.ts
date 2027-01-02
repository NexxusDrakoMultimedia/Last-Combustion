// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { Database } from 'sql.js';
import { drawOffers, rollBreak } from '../sim/companies';
import { createRng } from '../sim/rng';
import { sponsors as sponsorData, type SponsorData } from '../sim/sponsors';
import { SUPPLIERS, type Supplier } from '../sim/supply';
import { parts, partSuppliers, type PartCategory } from '../sim/upgrades';
import { supplyData } from '../sim/worldgen/data';
import { readCareer } from './career';
import { all } from './entries';
import { relationshipScore } from './negotiation';

export type CompanyKind = 'sponsor' | 'utility' | 'part_maker' | 'manufacturer';

/** Writes any sponsor the data has and the save lacks, with the ids the data order gives a new world. */
export function ensureSponsors(db: Database): void {
  const have = new Set(all(db, 'SELECT stable_id FROM sponsor').map((r) => r.stable_id as string));
  const taken = new Set(all(db, 'SELECT id FROM sponsor').map((r) => r.id as number));
  sponsorData.forEach((s, i) => {
    if (have.has(s.id)) return;
    const wanted = i + 1;
    db.run(
      'INSERT INTO sponsor (id, stable_id, name, home_country, tier, min_prestige, strength) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        taken.has(wanted) ? null : wanted,
        s.id,
        s.name,
        s.homeCountry,
        s.tier,
        s.minPrestige,
        s.strength,
      ],
    );
  });
}

/** Writes any part maker and part the data has and the save lacks, as `ensureSponsors` does. */
export function ensurePartMakers(db: Database): void {
  const ids = (table: 'part_supplier' | 'part') =>
    new Map(
      all(db, `SELECT stable_id, id FROM ${table}`).map((r) => [
        r.stable_id as string,
        r.id as number,
      ]),
    );
  /** The id a new world would give the row, or the next free one if something else has it. */
  const idFor = (table: 'part_supplier' | 'part', wanted: number): number | null =>
    all(db, `SELECT 1 FROM ${table} WHERE id = ?`, [wanted]).length > 0 ? null : wanted;
  const makers = ids('part_supplier');
  partSuppliers.forEach((s, i) => {
    if (makers.has(s.id)) return;
    db.run('INSERT INTO part_supplier (id, stable_id, name, home_country) VALUES (?, ?, ?, ?)', [
      idFor('part_supplier', i + 1),
      s.id,
      s.name,
      s.homeCountry,
    ]);
  });
  const have = ids('part');
  if (parts.every((p) => have.has(p.id))) return;
  const maker = ids('part_supplier');
  parts.forEach((p, i) => {
    if (have.has(p.id)) return;
    db.run(
      'INSERT INTO part (id, stable_id, supplier_id, category, grade, name, price, ps_pct, delta_kg, delta_grip, delta_handling, delta_traction, tyre_mm, legality_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        idFor('part', i + 1),
        p.id,
        maker.get(p.supplierId)!,
        p.category,
        p.grade,
        p.name,
        p.price,
        p.psPct,
        p.deltaKg,
        p.deltaGrip,
        p.deltaHandling,
        p.deltaTraction,
        p.tyreMm,
        p.legalityCost,
      ],
    );
  });
}

/** Whether a sponsor, a utility supplier, a part maker or a car maker is out of the series in a year. */
export function onBreak(db: Database, kind: CompanyKind, id: number, year: number): boolean {
  return (
    all(
      db,
      'SELECT 1 FROM company_break WHERE kind = ? AND company_id = ? AND from_year <= ? AND to_year >= ?',
      [kind, id, year, year],
    ).length > 0
  );
}

/**
 * Sends companies away for a while, like garages and drivers coming and going: each sponsor, utility
 * supplier, part maker and car maker that is not out already and has no deal in force with the player
 * withdraws with the chance in the balance data, for one to three years, then returns. Nobody leaves
 * for good, a part maker stays when fewer than three makers open to any garage would be left in one of
 * its categories, and a car maker stays when no other would have a starter car on sale. Each draw comes from
 * a stream named for the company and the year. Returns how many withdrew.
 */
export function rollBreaks(db: Database, year: number): number {
  const career = readCareer(db);
  if (!career) return 0;
  const rng = createRng(career.masterSeed);
  let out = 0;
  const dealt = new Set(
    all(db, 'SELECT sponsor_id FROM sponsor_deal WHERE start_year <= ? AND end_year >= ?', [
      year,
      year,
    ]).map((r) => `sponsor:${r.sponsor_id as number}`),
  );
  for (const r of all(
    db,
    'SELECT supplier_id FROM supply_contract WHERE start_year <= ? AND end_year >= ?',
    [year, year],
  ))
    dealt.add(`utility:${r.supplier_id as number}`);
  for (const r of all(
    db,
    'SELECT supplier_id FROM supplier_deal WHERE start_year <= ? AND end_year >= ?',
    [year, year],
  ))
    dealt.add(`part_maker:${r.supplier_id as number}`);
  for (const r of all(
    db,
    'SELECT manufacturer_id FROM manufacturer_deal WHERE start_year <= ? AND end_year >= ?',
    [year, year],
  ))
    dealt.add(`manufacturer:${r.manufacturer_id as number}`);
  const consider = (kind: CompanyKind, id: number) => {
    if (dealt.has(`${kind}:${id}`) || onBreak(db, kind, id, year)) return;
    const years = rollBreak(rng.stream(`company:${kind}:${id}:${year}`));
    if (years === null) return;
    db.run('INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES (?, ?, ?, ?)', [
      kind,
      id,
      year,
      year + years - 1,
    ]);
    out++;
  };
  for (const r of all(db, 'SELECT id FROM sponsor ORDER BY id'))
    consider('sponsor', r.id as number);
  for (const u of SUPPLIERS) consider('utility', u.id);
  ensurePartMakers(db);
  const makers = partMakerRows(db);
  for (const m of makers) {
    const spare = m.categories.every(
      (category) =>
        makers.filter(
          (o) =>
            o.id !== m.id &&
            o.minPrestige === 0 &&
            o.categories.includes(category) &&
            !onBreak(db, 'part_maker', o.id, year),
        ).length >= MIN_OPEN_MAKERS,
    );
    if (spare) consider('part_maker', m.id);
  }
  /** The makers with a starter car on sale this year. */
  const starters = all(
    db,
    "SELECT DISTINCT manufacturer_id AS id FROM car_model WHERE tier = 'starter' AND introduced_year <= ? AND (retired_year IS NULL OR retired_year > ?)",
    [year, year],
  ).map((r) => r.id as number);
  for (const m of all(db, 'SELECT id FROM manufacturer ORDER BY id')) {
    const id = m.id as number;
    if (starters.some((other) => other !== id && !onBreak(db, 'manufacturer', other, year)))
      consider('manufacturer', id);
  }
  return out;
}

/** How many companies of each kind left the series in a year; kinds that lost none are left out. */
export function breakCounts(db: Database, year: number): { kind: CompanyKind; count: number }[] {
  return all(
    db,
    'SELECT kind, COUNT(*) AS n FROM company_break WHERE from_year = ? GROUP BY kind ORDER BY kind',
    [year],
  ).map((r) => ({ kind: r.kind as CompanyKind, count: r.n as number }));
}

/**
 * The sponsors offered to a garage this season: three of those its prestige reaches and that are in the
 * series, drawn at random and weighted by tier, by how near their minimum prestige is to the garage's
 * and by the relationship. The same three wait all season (the draw comes from the seed, the garage
 * and the year). Sorted by tier, then by name.
 */
export function sponsorOffers(db: Database, garageId: number, reach: number): SponsorData[] {
  const career = readCareer(db);
  if (!career) return [];
  ensureSponsors(db);
  const year = Number(career.gameDate.slice(0, 4));
  const ids = new Map(
    all(db, 'SELECT id, stable_id FROM sponsor').map((r) => [
      r.stable_id as string,
      r.id as number,
    ]),
  );
  const pool = sponsorData.filter(
    (s) => s.minPrestige <= reach && !onBreak(db, 'sponsor', ids.get(s.id) ?? -1, year),
  );
  return drawOffers(
    createRng(career.masterSeed).stream(`offers:sponsor:${garageId}:${year}`),
    pool,
    reach,
    (s) =>
      relationshipScore(
        db,
        { type: 'garage', id: garageId },
        { type: 'sponsor', id: ids.get(s.id) ?? -1 },
      ),
  );
}

type Offerable = Supplier & { minPrestige: number };

/**
 * The suppliers offered to a garage in a category this season: three of those in the series that it can
 * deal with, drawn and weighted as the sponsors are, sorted by tier then name. A supplier the garage has
 * a contract with is always among them.
 */
export function supplierOffers(
  db: Database,
  garageId: number,
  category: string,
  prestige: number,
  canDeal: (s: Supplier) => boolean,
  contracted?: number,
): Supplier[] {
  const career = readCareer(db);
  if (!career) return [];
  const year = Number(career.gameDate.slice(0, 4));
  const pool: Offerable[] = SUPPLIERS.filter(
    (s) => s.category === category && canDeal(s) && !onBreak(db, 'utility', s.id, year),
  ).map((s) => ({ ...s, minPrestige: supplyData.tiers[s.tier].minPrestige }));
  const offered = drawOffers(
    createRng(career.masterSeed).stream(`offers:utility:${garageId}:${category}:${year}`),
    pool,
    prestige,
    (s) => relationshipScore(db, { type: 'garage', id: garageId }, { type: 'utility', id: s.id }),
  );
  const have = contracted === undefined ? undefined : SUPPLIERS.find((s) => s.id === contracted);
  return have && !offered.some((s) => s.id === have.id) ? [...offered, have] : offered;
}

/** The fewest makers, open to any garage, that a category is left with when makers take breaks. */
const MIN_OPEN_MAKERS = 3;

/** Draws the year's makers for a garage and category and records them. */
function drawPartOffer(
  db: Database,
  masterSeed: string,
  garageId: number,
  category: PartCategory,
  year: number,
): void {
  const prestige = Number(
    all(db, 'SELECT prestige FROM garage WHERE id = ?', [garageId])[0]!.prestige,
  );
  const pool = partMakerRows(db).filter(
    (m) =>
      m.categories.includes(category) &&
      m.minPrestige <= prestige &&
      !onBreak(db, 'part_maker', m.id, year),
  );
  const drawn = drawOffers(
    createRng(masterSeed).stream(`offers:part:${garageId}:${category}:${year}`),
    pool,
    prestige,
    (m) => relationshipScore(db, { type: 'garage', id: garageId }, { type: 'supplier', id: m.id }),
  );
  for (const maker of drawn)
    db.run('INSERT INTO part_offer (garage_id, category, year, supplier_id) VALUES (?, ?, ?, ?)', [
      garageId,
      category,
      year,
      maker.id,
    ]);
}

/** The part makers of a save with their data, in id order. */
function partMakerRows(db: Database) {
  const data = new Map(partSuppliers.map((s) => [s.id, s]));
  return all(db, 'SELECT id, stable_id FROM part_supplier ORDER BY id').flatMap((r) => {
    const maker = data.get(r.stable_id as string);
    return maker ? [{ ...maker, id: r.id as number }] : [];
  });
}

/**
 * The makers (row ids) a garage is offered in a part category this year: three drawn from those in the
 * series that its prestige reaches, weighted as sponsors are, plus any it has a deal with or has a
 * part of that category fitted from. The draw is kept the first time it is asked for, so it stays the
 * same all year.
 */
export function partMakerOffers(
  db: Database,
  garageId: number,
  category: PartCategory,
): Set<number> {
  const career = readCareer(db);
  if (!career) return new Set();
  const year = Number(career.gameDate.slice(0, 4));
  const stored = () =>
    all(
      db,
      'SELECT supplier_id AS id FROM part_offer WHERE garage_id = ? AND category = ? AND year = ? ORDER BY supplier_id',
      [garageId, category, year],
    ).map((r) => r.id as number);
  if (stored().length === 0) drawPartOffer(db, career.masterSeed, garageId, category, year);
  const drawn = stored().filter((id) => !onBreak(db, 'part_maker', id, year));
  const kept = all(
    db,
    `SELECT supplier_id AS id FROM supplier_deal
       WHERE garage_id = ? AND start_year <= ? AND end_year >= ?
     UNION SELECT p.supplier_id FROM car_part cp JOIN part p ON p.id = cp.part_id
       JOIN car c ON c.id = cp.car_id WHERE c.garage_id = ? AND cp.category = ?`,
    [garageId, year, year, garageId, category],
  );
  return new Set([...drawn, ...kept.map((r) => r.id as number)]);
}
