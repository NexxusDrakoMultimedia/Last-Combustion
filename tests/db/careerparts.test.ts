// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { careerParts } from '../../src/db/parts';
import { foundPlayerGarage, type OwnerSetup } from '../../src/db/player';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { createStarterOffers } from '../../src/db/starter';
import { fitPart, fittedParts, upgradeView } from '../../src/db/upgrades';
import { persistWorld } from '../../src/db/world';
import { drawParts } from '../../src/sim/partDraw';
import { upkeepFactor } from '../../src/sim/economy';
import { parts } from '../../src/sim/upgrades';
import { generateWorld } from '../../src/sim/worldgen';
import type { Tier } from '../../src/sim/worldgen/types';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const setup: OwnerSetup = {
  ownerName: 'Test Owner',
  identity: 'masculine',
  birthDate: '1990-06-01',
  garageName: 'Figure Test Racing',
  flag: 'AU',
  primaryColour: '#112233',
  secondaryColour: '#ddeeff',
};

const scalar = (db: Database, sql: string) => db.exec(sql)[0]?.values[0]?.[0];

/** A career whose player garage has one car, taken from a computer garage's entry. */
function fresh(seed = 'career-parts') {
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
  db.run('DELETE FROM car_part WHERE car_id = ?', [carId]);
  return { db, garageId, carId, seed };
}

const byId = (list: Iterable<{ id: string }>) => [...list].sort((a, b) => a.id.localeCompare(b.id));

describe('the parts a career holds', () => {
  it("stores a new career's own part figures", () => {
    const { db, seed } = fresh();
    expect(byId(careerParts(db).values())).toEqual(byId(drawParts(seed)));
  });

  it('offers and charges the stored figures', () => {
    const { db, garageId, carId } = fresh();
    const id = upgradeView(db, garageId, carId).offers[0]!.part.id;
    db.run('UPDATE part SET price = 12340, ps_pct = 0.5 WHERE stable_id = ?', [id]);
    const offer = upgradeView(db, garageId, carId).offers.find((o) => o.part.id === id)!;
    expect(offer.part.psPct).toBe(0.5);
    const tier = String(
      scalar(
        db,
        `SELECT m.tier FROM car c JOIN car_model m ON m.id = c.car_model_id WHERE c.id = ${carId}`,
      ),
    ) as Tier;
    expect(offer.price).toBe(Math.round(12340 * upkeepFactor(tier)));
    expect(fitPart(db, garageId, carId, id).price).toBe(offer.price);
  });

  it('uses the stored figures for a fitted car', () => {
    const { db, garageId, carId } = fresh();
    const id = upgradeView(db, garageId, carId).offers[0]!.part.id;
    db.run('UPDATE part SET delta_kg = -99 WHERE stable_id = ?', [id]);
    const kerb = () => Number(scalar(db, `SELECT kerb_kg_current FROM car WHERE id = ${carId}`));
    const before = kerb();
    fitPart(db, garageId, carId, id);
    expect(kerb()).toBe(before - 99);
    expect(fittedParts(db, carId)[0]!.deltaKg).toBe(-99);
  });

  it('keeps the data figures in a save that holds them', () => {
    const { db } = fresh();
    for (const p of parts)
      db.run(
        'UPDATE part SET price = ?, ps_pct = ?, delta_kg = ?, delta_grip = ?, delta_handling = ?, delta_traction = ?, tyre_mm = ?, legality_cost = ? WHERE stable_id = ?',
        [
          p.price,
          p.psPct,
          p.deltaKg,
          p.deltaGrip,
          p.deltaHandling,
          p.deltaTraction,
          p.tyreMm,
          p.legalityCost,
          p.id,
        ],
      );
    expect(byId(careerParts(db).values())).toEqual(byId(parts));
  });
});
