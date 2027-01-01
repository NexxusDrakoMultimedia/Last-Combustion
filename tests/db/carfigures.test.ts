// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { loadEntries } from '../../src/db/entries';
import { buyNewCar, createUsedCar, dealerOffers } from '../../src/db/market';
import { foundPlayerGarage } from '../../src/db/player';
import { fitPart, removePart } from '../../src/db/upgrades';
import { migrate } from '../../src/db/migrate';
import { migrations } from '../../src/db/migrations';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, openDatabase, type Database, type SqlJsStatic } from '../../src/db/sql';
import { persistWorld } from '../../src/db/world';
import { drawCarModels, factorySpec } from '../../src/sim/carDraw';
import { equalizerMm } from '../../src/sim/equalizer';
import { createRng } from '../../src/sim/rng';
import { generateWorld } from '../../src/sim/worldgen';
import type { Layout } from '../../src/sim/worldgen/types';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const rows = (db: Database, sql: string) => db.exec(sql)[0]?.values ?? [];
const SEED = 'car-figures';

function world(): Database {
  const db = createNewDatabase(SQL);
  createCareer(db, {
    mode: 'garage_owner',
    masterSeed: SEED,
    startYear: 2031,
    difficulty: 'standard',
  });
  persistWorld(db, generateWorld(SEED));
  return db;
}

const scalar = (db: Database, sql: string) => db.exec(sql)[0]?.values[0]?.[0];

function player(db: Database): number {
  const garageId = foundPlayerGarage(db, {
    ownerName: 'Test Owner',
    identity: 'masculine',
    birthDate: '1990-06-01',
    garageName: 'Car Test Racing',
    flag: 'AU',
    primaryColour: '#112233',
    secondaryColour: '#ddeeff',
  });
  db.run('UPDATE garage SET cash = 100000000, prestige = 10 WHERE id = ?', [garageId]);
  return garageId;
}

const newCar = (db: Database, garageId: number) => {
  const model = Number(
    scalar(db, "SELECT id FROM car_model WHERE tier = 'starter' ORDER BY id LIMIT 1"),
  );
  buyNewCar(db, garageId, model);
  return Number(scalar(db, 'SELECT MAX(id) FROM car'));
};

const usedCar = (db: Database, garageId: number) =>
  createUsedCar(db, createRng(SEED).stream('test-used'), garageId, '2031-03-01').carId;

/** The stock figures a car holds, and what its model and year should draw. */
function figures(db: Database, carId: number) {
  const [stableId, year, ps, kerb] = rows(
    db,
    `SELECT m.stable_id, c.model_year, c.stock_ps, c.stock_kerb_kg FROM car c JOIN car_model m ON m.id = c.car_model_id WHERE c.id = ${carId}`,
  )[0]!;
  const model = drawCarModels(SEED).find((m) => m.id === stableId)!;
  return { held: [ps, kerb], drawn: factorySpec(SEED, model, Number(year)) };
}

describe('cars made during a career', () => {
  it('carry their factory figures, new or used', () => {
    const db = world();
    const garageId = player(db);
    for (const carId of [newCar(db, garageId), usedCar(db, garageId)]) {
      const { held, drawn } = figures(db, carId);
      expect(held).toEqual([drawn.ps, drawn.kerbKg]);
      expect(scalar(db, `SELECT kerb_kg_current FROM car WHERE id = ${carId}`)).toBe(drawn.kerbKg);
    }
  });

  it('show at the dealer exactly what the car bought will have', () => {
    const db = world();
    const garageId = player(db);
    const offers = dealerOffers(db, garageId);
    expect(offers.length).toBeGreaterThan(0);
    for (const offer of offers.slice(0, 5)) {
      buyNewCar(db, garageId, offer.modelId);
      const carId = Number(scalar(db, 'SELECT MAX(id) FROM car'));
      expect([offer.ps, offer.kerbKg]).toEqual(figures(db, carId).held);
    }
  });

  it('carry none in a career from before', () => {
    const db = world();
    db.run('UPDATE career SET spec_draw = 0');
    const garageId = player(db);
    for (const carId of [newCar(db, garageId), usedCar(db, garageId)])
      expect(figures(db, carId).held).toEqual([null, null]);
  });

  it('return to their own weight when a part comes off', () => {
    const db = world();
    const garageId = player(db);
    const carId = newCar(db, garageId);
    // A model year heavier than its model, which allows a wider tyre than the model's.
    const model = `(SELECT car_model_id FROM car WHERE id = ${carId})`;
    const heavy = Number(scalar(db, `SELECT base_kerb_kg + 60 FROM car_model WHERE id = ${model}`));
    const layout = scalar(db, `SELECT layout FROM car_model WHERE id = ${model}`) as Layout;
    const tyre = equalizerMm(heavy, layout);
    db.run(
      'UPDATE car SET stock_kerb_kg = ?, kerb_kg_current = ?, tyre_width_mm = ? WHERE id = ?',
      [heavy, heavy, tyre, carId],
    );
    fitPart(db, garageId, carId, 'forced-induction-sport');
    removePart(db, garageId, carId, 'forced_induction');
    expect(scalar(db, `SELECT kerb_kg_current FROM car WHERE id = ${carId}`)).toBe(heavy);
    expect(scalar(db, `SELECT tyre_width_mm FROM car WHERE id = ${carId}`)).toBe(tyre);
  });

  it('race with their own power', () => {
    const db = world();
    const seasonId = Number(scalar(db, 'SELECT id FROM season'));
    const carId = Number(scalar(db, 'SELECT car_id FROM entry ORDER BY id LIMIT 1'));
    db.run('DELETE FROM car_part WHERE car_id = ?', [carId]);
    db.run('UPDATE car SET stock_ps = 777 WHERE id = ?', [carId]);
    const entry = loadEntries(db, seasonId).find(
      (e) => scalar(db, `SELECT car_id FROM entry WHERE id = ${e.entryId}`) === carId,
    )!;
    expect(entry.car.ps).toBe(777);
  });
});

describe('car figures in a new world', () => {
  it('stores the drawn models', () => {
    const db = world();
    const drawn = new Map(drawCarModels(SEED).map((m) => [m.id, m]));
    for (const [id, ps, kerb, price] of rows(
      db,
      'SELECT stable_id, base_ps, base_kerb_kg, price_new FROM car_model',
    )) {
      const m = drawn.get(String(id))!;
      expect([ps, kerb, price]).toEqual([m.ps, m.kerbKg, m.priceNew]);
    }
  });

  it('gives every starting car its own factory figures and a legal tyre', () => {
    const db = world();
    const drawn = new Map(drawCarModels(SEED).map((m) => [m.id, m]));
    const cars = rows(
      db,
      'SELECT m.stable_id, c.model_year, c.stock_ps, c.stock_kerb_kg, c.kerb_kg_current, c.tyre_width_mm, m.layout FROM car c JOIN car_model m ON m.id = c.car_model_id',
    );
    expect(cars.length).toBeGreaterThan(300);
    for (const [id, year, ps, kerb, current, tyre, layout] of cars) {
      const spec = factorySpec(SEED, drawn.get(String(id))!, Number(year));
      expect([ps, kerb, current]).toEqual([spec.ps, spec.kerbKg, spec.kerbKg]);
      expect(Number(tyre)).toBeLessThanOrEqual(equalizerMm(spec.kerbKg, layout as Layout));
    }
    expect(rows(db, 'SELECT spec_draw FROM career')[0]![0]).toBe(1);
  });

  it('leaves a save from before without drawn figures', () => {
    const db = openDatabase(SQL);
    migrate(
      db,
      migrations.filter((m) => m.version < 69),
    );
    createCareer(db, {
      mode: 'garage_owner',
      masterSeed: SEED,
      startYear: 2031,
      difficulty: 'standard',
    });
    migrate(db, migrations);
    expect(rows(db, 'SELECT spec_draw FROM career')[0]![0]).toBe(0);
    expect(rows(db, 'SELECT stock_ps, stock_kerb_kg FROM car')).toEqual([]);
  });
});
