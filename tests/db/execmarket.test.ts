// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { recordDeaths } from '../../src/db/deaths';
import {
  executiveCandidates,
  executiveMarketViews,
  offerExecutiveContract,
  openExecutiveNegotiation,
} from '../../src/db/executives';
import { foundPlayerGarage, type OwnerSetup } from '../../src/db/player';
import { createNewDatabase } from '../../src/db/session';
import { loadSql, type Database, type SqlJsStatic } from '../../src/db/sql';
import { createStarterOffers } from '../../src/db/starter';
import { persistWorld } from '../../src/db/world';
import type { Reading } from '../../src/sim/scouting';
import { generateWorld } from '../../src/sim/worldgen';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await loadSql();
});

const scalar = (db: Database, sql: string) => db.exec(sql)[0]?.values[0]?.[0];

const setup: OwnerSetup = {
  ownerName: 'Test Owner',
  identity: 'masculine',
  birthDate: '1990-06-01',
  garageName: 'Market Test Racing',
  flag: 'AU',
  primaryColour: '#112233',
  secondaryColour: '#ddeeff',
};

function fresh(seed = 'exec-market'): { db: Database; garageId: number } {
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
  db.run('UPDATE garage SET cash = 100000000, prestige = 10 WHERE id = ?', [garageId]);
  return { db, garageId };
}

/** Puts a person on the job market, last employed by a computer garage (or the one given). */
function onTheMarket(
  db: Database,
  name: string,
  over: { skill?: number; garageId?: number; reason?: string; leftOn?: string } = {},
): number {
  const from =
    over.garageId ?? Number(scalar(db, 'SELECT MIN(id) FROM garage WHERE is_player = 0'));
  db.run(
    `INSERT INTO executive (garage_id, role, name, birth_year, skill, status, salary, start_year, end_year, hired_on, left_on, left_reason)
     VALUES (?, 'finance_director', ?, 1980, ?, 'left', 100000, 2029, 2030, '2029-02-01', ?, ?)`,
    [from, name, over.skill ?? 60, over.leftOn ?? '2030-06-01', over.reason ?? 'dismissed'],
  );
  return Number(scalar(db, 'SELECT MAX(id) FROM executive'));
}

const holds = (reading: Reading, value: number): boolean =>
  reading.kind === 'exact'
    ? reading.value === value
    : reading.kind === 'range'
      ? reading.low <= value && value <= reading.high
      : true;

describe('executives on the job market', () => {
  it('offers at most three from the market, as readings', () => {
    const { db, garageId } = fresh();
    for (const name of ['Ada', 'Bo', 'Cy', 'Di', 'Ed']) onTheMarket(db, name);
    const views = executiveMarketViews(db, garageId, 'finance_director');
    expect(views).toHaveLength(3);
    for (const v of views) expect(holds(v.skill, 60)).toBe(true);
    expect(views.some((v) => v.skill.kind !== 'exact')).toBe(true);
  });

  it('leaves out someone retired, dead or out of work too long', () => {
    const { db, garageId } = fresh();
    onTheMarket(db, 'Retired', { reason: 'retired' });
    const died = onTheMarket(db, 'Died');
    const death = {
      kind: 'executive',
      id: died,
      name: 'Died',
      date: '2030-09-01',
      cause: 'illness',
    } as const;
    recordDeaths(db, [death], 2030);
    onTheMarket(db, 'Too Long', { leftOn: '2027-06-01' });
    expect(executiveMarketViews(db, garageId, 'finance_director')).toEqual([]);
  });

  it('leaves out someone who walked away from this garage this year', () => {
    const { db, garageId } = fresh();
    const talks = openExecutiveNegotiation(db, garageId, 'finance_director', 0);
    const name = executiveCandidates(db, garageId, 'finance_director')[0]!.name;
    let outcome = offerExecutiveContract(db, talks.id, { salary: 0, years: 1 });
    while (outcome.kind === 'countered')
      outcome = offerExecutiveContract(db, talks.id, { salary: 0, years: 1 });
    expect(outcome.kind).toBe('walked');
    expect(executiveMarketViews(db, garageId, 'finance_director').map((v) => v.name)).not.toContain(
      name,
    );
  });

  it('shows someone who worked here before exactly', () => {
    const { db, garageId } = fresh();
    onTheMarket(db, 'Old Hand', { garageId });
    const [view] = executiveMarketViews(db, garageId, 'finance_director');
    expect(view!.skill).toEqual({ kind: 'exact', value: 60 });
  });
});
