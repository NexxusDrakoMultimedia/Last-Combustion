// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { onBreak, rollBreaks } from '../../src/db/companies';
import { offerDeal, openDealNegotiation } from '../../src/db/deals';
import { buyNewCar, dealerOffers, dealerQuote, isOnSale, modelsOnSale } from '../../src/db/market';
import { foundPlayerGarage, type OwnerSetup } from '../../src/db/player';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { createStarterOffers } from '../../src/db/starter';
import { persistWorld } from '../../src/db/world';
import { generateWorld } from '../../src/sim/worldgen';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const setup: OwnerSetup = {
  ownerName: 'Test Owner',
  identity: 'masculine',
  birthDate: '1990-06-01',
  garageName: 'Break Test Racing',
  flag: 'AU',
  primaryColour: '#112233',
  secondaryColour: '#ddeeff',
};

const scalar = (db: Database, sql: string) => db.exec(sql)[0]?.values[0]?.[0];

function fresh(seed = 'maker-breaks'): { db: Database; garageId: number } {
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
  db.run('UPDATE garage SET cash = 100000000 WHERE id = ?', [garageId]);
  return { db, garageId };
}

/** A maker with something on sale: its row id, stable id and one model on sale. */
function seller(db: Database, garageId: number) {
  const offer = dealerOffers(db, garageId)[0]!;
  const [id, stableId] = db.exec(
    `SELECT f.id, f.stable_id FROM car_model m JOIN manufacturer f ON f.id = m.manufacturer_id WHERE m.id = ${offer.modelId}`,
  )[0]!.values[0]!;
  return { id: Number(id), stableId: String(stableId), modelId: offer.modelId };
}

const sendAway = (db: Database, id: number) =>
  db.run(
    "INSERT INTO company_break (kind, company_id, from_year, to_year) VALUES ('manufacturer', ?, 2031, 2031)",
    [id],
  );

describe('chassis numbers in a new world', () => {
  it("start with the maker's name as the career has it", () => {
    const { db } = fresh('chassis');
    const rows = db.exec(
      'SELECT c.chassis_no, m.name FROM car c JOIN car_model m ON m.id = c.car_model_id',
    )[0]!.values;
    for (const [chassis, name] of rows)
      expect(String(chassis).split('-')[1]).toBe(
        String(name).split(' ')[0]!.slice(0, 3).toUpperCase(),
      );
  });
});

describe('car makers taking breaks', () => {
  it('come and go, never for good, always leaving a starter car to buy', () => {
    const { db } = fresh();
    for (let year = 2032; year <= 2080; year++) {
      rollBreaks(db, year);
      const starters = db
        .exec(
          "SELECT manufacturer_id, tier, introduced_year, retired_year FROM car_model WHERE tier = 'starter'",
        )[0]!
        .values.filter(
          ([maker, tier, introduced, retired]) =>
            isOnSale(
              {
                tier: tier as string,
                introduced_year: introduced as number,
                retired_year: retired as number | null,
              },
              year,
            ) && !onBreak(db, 'manufacturer', maker as number, year),
        );
      expect(starters.length, String(year)).toBeGreaterThan(0);
    }
    const mine = "FROM company_break WHERE kind = 'manufacturer'";
    expect(Number(scalar(db, `SELECT COUNT(*) ${mine}`))).toBeGreaterThan(0);
    expect(Number(scalar(db, `SELECT MAX(to_year - from_year) ${mine}`))).toBeLessThanOrEqual(2);
  });

  it('do not leave while the player has a deal with them', () => {
    const { db, garageId } = fresh();
    const maker = seller(db, garageId);
    db.run(
      'INSERT INTO manufacturer_deal (garage_id, manufacturer_id, discount, start_year, end_year) VALUES (?, ?, 0.05, 2031, 2060)',
      [garageId, maker.id],
    );
    for (let year = 2032; year <= 2060; year++) {
      rollBreaks(db, year);
      expect(onBreak(db, 'manufacturer', maker.id, year)).toBe(false);
    }
  });

  it('sell no new cars and make no new deals while away', () => {
    const { db, garageId } = fresh();
    const maker = seller(db, garageId);
    const bought = buyNewCar(db, garageId, maker.modelId);
    const value = dealerQuote(db, bought.carId);
    const talks = openDealNegotiation(db, 'manufacturer', garageId, maker.stableId);
    sendAway(db, maker.id);
    expect(dealerOffers(db, garageId).map((o) => o.modelId)).not.toContain(maker.modelId);
    expect(modelsOnSale(db).map((m) => m.id)).not.toContain(maker.modelId);
    expect(() => buyNewCar(db, garageId, maker.modelId)).toThrow(/out of the series/);
    expect(() => offerDeal(db, talks.id, { discount: 0.01, years: 1 })).toThrow(
      /out of the series/,
    );
    expect(() => openDealNegotiation(db, 'manufacturer', garageId, maker.stableId)).toThrow(
      /out of the series/,
    );
    expect(dealerQuote(db, bought.carId)).toBe(value);
  });
});
