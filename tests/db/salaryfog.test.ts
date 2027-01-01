// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import * as fc from 'fast-check';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { salaryHint } from '../../src/db/freeagents';
import { foundPlayerGarage, type OwnerSetup } from '../../src/db/player';
import { driverProfile } from '../../src/db/registry';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { persistWorld } from '../../src/db/world';
import { generateWorld } from '../../src/sim/worldgen';

let SQL: SqlJsStatic;
let db: Database;
let garageId: number;
/** Drivers under contract to other garages, whom the player has never dealt with. */
let rivals: number[];

const setup: OwnerSetup = {
  ownerName: 'Test Owner',
  identity: 'masculine',
  birthDate: '1990-06-01',
  garageName: 'Salary Test Racing',
  flag: 'AU',
  primaryColour: '#112233',
  secondaryColour: '#ddeeff',
};

const column = (sql: string): number[] => (db.exec(sql)[0]?.values ?? []).map((v) => Number(v[0]));

beforeAll(async () => {
  SQL = await loadSql();
  db = createNewDatabase(SQL);
  createCareer(db, {
    mode: 'garage_owner',
    masterSeed: 'fog-salaries',
    startYear: 2031,
    difficulty: 'standard',
  });
  persistWorld(db, generateWorld('fog-salaries'));
  garageId = foundPlayerGarage(db, setup);
  rivals = column(
    `SELECT driver_id FROM contract WHERE driver_id NOT IN
       (SELECT driver_id FROM contract WHERE garage_id = ${garageId}) ORDER BY driver_id LIMIT 40`,
  );
});

describe('what the player reads of a driver’s salary', () => {
  it('estimates a rival contract from the rating reading', () => {
    const profile = driverProfile(db, rivals[0]!);
    const hint = salaryHint(profile.skills.rating, profile.goldBorderYear !== null);
    expect(hint.low).toBeLessThan(hint.high);
    expect(profile.contracts[0]).toMatchObject({ estimate: true, salary: hint });
  });

  it('never moves with what a rival is really paid', async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 0, max: rivals.length - 1 }),
        fc.integer({ min: 0, max: 2_000_000 }),
        (i, paid) => {
          const before = driverProfile(db, rivals[i]!).contracts;
          db.run('UPDATE contract SET salary = ? WHERE driver_id = ?', [paid, rivals[i]!]);
          expect(driverProfile(db, rivals[i]!).contracts).toEqual(before);
        },
      ),
      { numRuns: 30, seed: 2031 },
    );
  });

  it('shows what the player’s own garage paid, even after the driver has left', () => {
    const id = rivals[1]!;
    db.run(
      `INSERT INTO contract (driver_id, garage_id, start_year, end_year, salary, role, release_fee)
       VALUES (?, ?, 2027, 2028, 12345, 'lead', 0)`,
      [id, garageId],
    );
    const [past, current] = driverProfile(db, id).contracts;
    expect(past).toMatchObject({ estimate: false, salary: { low: 12345, high: 12345 } });
    expect(current!.estimate).toBe(true);
  });

  it('shows every salary once the rating is exact', () => {
    const own = column(`SELECT driver_id FROM entry WHERE garage_id = ${garageId}`)[0]!;
    const other = column(`SELECT id FROM garage WHERE id != ${garageId} ORDER BY id LIMIT 1`)[0]!;
    db.run(
      `INSERT INTO contract (driver_id, garage_id, start_year, end_year, salary, role, release_fee)
       VALUES (?, ?, 2027, 2028, 54321, 'lead', 0)`,
      [own, other],
    );
    const profile = driverProfile(db, own);
    expect(profile.skills.rating.kind).toBe('exact');
    expect(profile.contracts[0]).toMatchObject({
      estimate: false,
      salary: { low: 54321, high: 54321 },
    });
  });
});
