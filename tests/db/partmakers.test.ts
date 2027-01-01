// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { ensurePartMakers, onBreak, partMakerOffers, rollBreaks } from '../../src/db/companies';
import { openDealNegotiation } from '../../src/db/deals';
import { getSchemaVersion, migrate } from '../../src/db/migrate';
import { migrations } from '../../src/db/migrations';
import { foundPlayerGarage, type OwnerSetup } from '../../src/db/player';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { createStarterOffers } from '../../src/db/starter';
import { fitPart, fittedParts, upgradeView } from '../../src/db/upgrades';
import { persistWorld } from '../../src/db/world';
import { parts, partSuppliers, type PartCategory } from '../../src/sim/upgrades';
import { generateWorld } from '../../src/sim/worldgen';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const setup: OwnerSetup = {
  ownerName: 'Test Owner',
  identity: 'masculine',
  birthDate: '1990-06-01',
  garageName: 'Maker Test Racing',
  flag: 'AU',
  primaryColour: '#112233',
  secondaryColour: '#ddeeff',
};

const scalar = (db: Database, sql: string) => db.exec(sql)[0]?.values[0]?.[0];
const rows = (db: Database, sql: string) => db.exec(sql)[0]?.values ?? [];
const CATEGORIES = [...new Set(parts.map((p) => p.category))];
const makerId = (db: Database, stableId: string) =>
  Number(scalar(db, `SELECT id FROM part_supplier WHERE stable_id = '${stableId}'`));

/** A career whose player garage has one car, taken from a computer garage's entry. */
function fresh(seed = 'part-makers'): { db: Database; garageId: number; carId: number } {
  const db = createNewDatabase(SQL);
  createCareer(db, {
    mode: 'garage_owner',
    masterSeed: seed,
    startYear: 2031,
    difficulty: 'standard',
  });
  persistWorld(db, generateWorld(seed));
  const garageId = foundPlayerGarage(db, setup);
  createStarterOffers(db);
  const carId = Number(scalar(db, 'SELECT car_id FROM entry ORDER BY id LIMIT 1'));
  db.run('UPDATE car SET garage_id = ? WHERE id = ?', [garageId, carId]);
  db.run('UPDATE garage SET cash = 100000000, prestige = 10 WHERE id = ?', [garageId]);
  return { db, garageId, carId };
}

const listed = (db: Database, garageId: number, carId: number, category: PartCategory) => [
  ...new Set(
    upgradeView(db, garageId, carId)
      .offers.filter((o) => o.part.category === category)
      .map((o) => o.part.supplierId),
  ),
];

describe('part makers in a save', () => {
  it('come back, once, in a save that has only the first six', () => {
    const { db } = fresh();
    const all = 'SELECT id, stable_id, supplier_id FROM part ORDER BY id';
    const before = rows(db, all);
    db.run('DELETE FROM part WHERE id > 30');
    db.run('DELETE FROM part_supplier WHERE id > 6');
    ensurePartMakers(db);
    ensurePartMakers(db);
    expect(rows(db, all)).toEqual(before);
    expect(scalar(db, 'SELECT COUNT(*) FROM part_supplier')).toBe(partSuppliers.length);
  });

  it('keeps the breaks already recorded when the table is rebuilt', () => {
    const db = new SQL.Database();
    migrate(db, migrations.slice(0, 67));
    db.run(
      "INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES ('sponsor', 3, 2031, 2032)",
    );
    migrate(db);
    expect(getSchemaVersion(db)).toBe(68);
    expect(rows(db, 'SELECT * FROM company_break')).toEqual([['sponsor', 3, 2031, 2032]]);
    db.run(
      "INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES ('part_maker', 1, 2031, 2031)",
    );
  });

  it('come and go, never for good, leaving three open makers in every category', () => {
    const { db } = fresh('part-maker-breaks');
    for (let year = 2032; year <= 2080; year++) {
      rollBreaks(db, year);
      for (const category of CATEGORIES) {
        const open = partSuppliers.filter(
          (s) =>
            s.categories.includes(category) &&
            s.minPrestige === 0 &&
            !onBreak(db, 'part_maker', makerId(db, s.id), year),
        );
        expect(open.length, `${category} ${year}`).toBeGreaterThanOrEqual(3);
      }
    }
    expect(
      Number(scalar(db, "SELECT COUNT(*) FROM company_break WHERE kind = 'part_maker'")),
    ).toBeGreaterThan(0);
    expect(
      Number(
        scalar(db, "SELECT MAX(to_year - from_year) FROM company_break WHERE kind = 'part_maker'"),
      ),
    ).toBeLessThanOrEqual(2);
  });

  it('do not leave while the player has a deal with them', () => {
    const { db, garageId } = fresh('part-maker-deal');
    const id = makerId(db, 'outback-racing');
    db.run(
      'INSERT INTO supplier_deal (garage_id, supplier_id, discount, start_year, end_year) VALUES (?, ?, 0.05, 2031, 2060)',
      [garageId, id],
    );
    for (let year = 2032; year <= 2060; year++) {
      rollBreaks(db, year);
      expect(onBreak(db, 'part_maker', id, year)).toBe(false);
    }
  });
});

describe('the three makers on offer', () => {
  it('lists three of each category, the same all year', () => {
    const { db, garageId, carId } = fresh();
    for (const category of CATEGORIES) {
      const first = listed(db, garageId, carId, category);
      expect(first, category).toHaveLength(3);
      expect(listed(db, garageId, carId, category)).toEqual(first);
    }
  });

  it('does not draw a premium maker below its prestige', () => {
    const { db, garageId, carId } = fresh();
    const premium = new Set(partSuppliers.filter((s) => s.minPrestige > 10).map((s) => s.id));
    for (const category of CATEGORIES)
      for (const id of listed(db, garageId, carId, category)) expect(premium.has(id)).toBe(false);
  });

  /** A maker of engines that this garage was not offered this year. */
  const notDrawn = (db: Database, garageId: number) => {
    const drawn = partMakerOffers(db, garageId, 'engine');
    return partSuppliers.find(
      (s) =>
        s.categories.includes('engine') && s.minPrestige === 0 && !drawn.has(makerId(db, s.id)),
    )!;
  };

  it('also lists a maker the garage has a deal with or a part fitted from', () => {
    const { db, garageId, carId } = fresh();
    const other = notDrawn(db, garageId);
    db.run(
      'INSERT INTO supplier_deal (garage_id, supplier_id, discount, start_year, end_year) VALUES (?, ?, 0.05, 2031, 2031)',
      [garageId, makerId(db, other.id)],
    );
    expect(listed(db, garageId, carId, 'engine')).toContain(other.id);
    db.run('DELETE FROM supplier_deal');
    const part = parts.find((p) => p.supplierId === other.id && p.category === 'engine')!;
    fitPart(db, garageId, carId, part.id);
    expect(listed(db, garageId, carId, 'engine')).toContain(other.id);
  });

  it("keeps the year's three when the garage's prestige changes, until the next year", () => {
    const { db, garageId, carId } = fresh();
    const before = CATEGORIES.map((c) => [...partMakerOffers(db, garageId, c)]);
    db.run('UPDATE garage SET prestige = 100 WHERE id = ?', [garageId]);
    expect(CATEGORIES.map((c) => [...partMakerOffers(db, garageId, c)])).toEqual(before);
    db.run("UPDATE career SET game_date = '2032-01-01'");
    expect(CATEGORIES.map((c) => [...partMakerOffers(db, garageId, c)])).not.toEqual(before);
    expect(listed(db, garageId, carId, 'engine')).toHaveLength(3);
  });

  it('marks a maker on a break as unavailable to the cars that do not run its part', () => {
    const { db, garageId, carId } = fresh();
    const second = Number(
      scalar(db, `SELECT car_id FROM entry WHERE car_id <> ${carId} ORDER BY id LIMIT 1`),
    );
    db.run('UPDATE car SET garage_id = ? WHERE id = ?', [garageId, second]);
    fitPart(db, garageId, carId, 'engine-street');
    db.run(
      "INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES ('part_maker', ?, 2031, 2031)",
      [makerId(db, 'outback-racing')],
    );
    const sport = (car: number) =>
      upgradeView(db, garageId, car).offers.find((o) => o.part.id === 'engine-sport')!;
    expect(sport(carId).available).toBe(true);
    expect(sport(second).available).toBe(false);
    expect(() => fitPart(db, garageId, second, 'engine-sport')).toThrow(/out of the series/);
  });

  it('refuses new business with a maker on a break but keeps what is fitted', () => {
    const { db, garageId, carId } = fresh();
    const maker = partSuppliers.find((s) => s.id === 'outback-racing')!;
    const away = () =>
      db.run(
        "INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES ('part_maker', ?, 2031, 2031)",
        [makerId(db, maker.id)],
      );
    away();
    expect(listed(db, garageId, carId, 'engine')).not.toContain(maker.id);
    expect(() => fitPart(db, garageId, carId, 'engine-street')).toThrow(/out of the series/);
    expect(() => openDealNegotiation(db, 'supplier', garageId, maker.id)).toThrow(
      /out of the series/,
    );
    db.run('DELETE FROM company_break');
    fitPart(db, garageId, carId, 'engine-street');
    away();
    expect(listed(db, garageId, carId, 'engine')).toContain(maker.id);
    expect(fittedParts(db, carId).map((p) => p.id)).toContain('engine-street');
    expect(() => fitPart(db, garageId, carId, 'engine-sport')).not.toThrow();
  });
});
