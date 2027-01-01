// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { migrate } from '../../src/db/migrate';
import { CAR_RENAMES } from '../../src/db/migrations/0067_car_names';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { persistWorld } from '../../src/db/world';
import { carModels } from '../../src/sim/worldgen/data';
import { generateWorld } from '../../src/sim/worldgen';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const rows = (db: Database, sql: string) => db.exec(sql)[0]?.values ?? [];

/** A career as an earlier version saved it: every model under some other name, at schema 66. */
function oldSave(): Database {
  const db = createNewDatabase(SQL);
  createCareer(db, {
    mode: 'garage_owner',
    masterSeed: 'car-names',
    startYear: 2031,
    difficulty: 'standard',
  });
  persistWorld(db, generateWorld('car-names'));
  db.exec(`
    UPDATE car_model SET
      name = (SELECT f.name FROM manufacturer f WHERE f.id = car_model.manufacturer_id) || ' Old ' || id,
      stable_id = (SELECT f.stable_id FROM manufacturer f WHERE f.id = car_model.manufacturer_id) || '-old-' || id;
    DROP TABLE part_offer;
    ALTER TABLE car DROP COLUMN stock_ps;
    ALTER TABLE car DROP COLUMN stock_kerb_kg;
    ALTER TABLE career DROP COLUMN spec_draw;
    PRAGMA user_version = 66;
  `);
  return db;
}

describe('renaming the car models of an older save (schema version 67)', () => {
  it('gives every renamed model the name and id it ships with now', () => {
    const db = oldSave();
    migrate(db);
    const saved = new Map(
      rows(db, 'SELECT id, stable_id, name FROM car_model').map((r) => [r[0], [r[1], r[2]]]),
    );
    for (const [id] of CAR_RENAMES) {
      const shipped = carModels[id - 1]!;
      expect(saved.get(id)).toEqual([shipped.id, shipped.name]);
    }
    expect(rows(db, "SELECT COUNT(*) FROM car_model WHERE name LIKE '% Old %'")[0]![0]).toBe(
      carModels.length - CAR_RENAMES.length,
    );
  });

  it('renames the car in the ledger, and leaves other notes alone', () => {
    const db = oldSave();
    const [id] = CAR_RENAMES[0]!;
    const old = rows(db, `SELECT name FROM car_model WHERE id = ${id}`)[0]![0] as string;
    db.run('DELETE FROM ledger');
    db.run(
      `INSERT INTO ledger (garage_id, round_id, date, category, amount, note)
       VALUES (1, NULL, '2031-01-02', 'car_purchase', -1, ?), (1, NULL, '2031-01-02', 'gear', -1, ?)`,
      [`${old} 000·ABC`, 'Refurbished a helmet'],
    );
    migrate(db);
    expect(rows(db, 'SELECT note FROM ledger ORDER BY id')).toEqual([
      [`${carModels[id - 1]!.name} 000·ABC`],
      ['Refurbished a helmet'],
    ]);
  });
});
