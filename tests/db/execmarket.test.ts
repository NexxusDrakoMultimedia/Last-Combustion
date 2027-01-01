// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { beforeAll, describe, expect, it } from 'vitest';
import { createCareer } from '../../src/db/career';
import { recordDeaths } from '../../src/db/deaths';
import {
  executiveCandidates,
  executiveMarketViews,
  offerExecutiveContract,
  openExecutiveMarketNegotiation,
  openExecutiveNegotiation,
} from '../../src/db/executives';
import { personProfile } from '../../src/db/people';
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

describe('talks with an executive from the job market', () => {
  const row = (db: Database, id: number) =>
    db.exec(`SELECT garage_id, status, left_on, left_reason FROM executive WHERE id = ${id}`)[0]!
      .values[0];
  const count = (db: Database) => scalar(db, 'SELECT COUNT(*) FROM executive');
  const open = (db: Database, garageId: number, id: number) =>
    openExecutiveMarketNegotiation(db, garageId, 'finance_director', id);
  const walk = (db: Database, negotiationId: number) => {
    let outcome = offerExecutiveContract(db, negotiationId, { salary: 0, years: 1 });
    while (outcome.kind === 'countered')
      outcome = offerExecutiveContract(db, negotiationId, { salary: 0, years: 1 });
    return outcome.kind;
  };

  it('hires them on the same id', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    const before = count(db);
    const talks = open(db, garageId, id);
    expect(talks.executiveId).toBe(id);
    const outcome = offerExecutiveContract(db, talks.id, { salary: 10_000_000, years: 2 });
    expect(outcome.kind).toBe('accepted');
    expect(row(db, id)).toEqual([garageId, 'employed', null, null]);
    expect(count(db)).toBe(before);
  });

  it('leaves them as they were when they walk', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    const before = row(db, id);
    expect(walk(db, open(db, garageId, id).id)).toBe('walked');
    expect(row(db, id)).toEqual(before);
    expect(() => open(db, garageId, id)).toThrow(/walked away/);
  });

  it('leaves them as they were when talks are abandoned', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    const before = row(db, id);
    open(db, garageId, id);
    openExecutiveNegotiation(db, garageId, 'finance_director', 0);
    expect(row(db, id)).toEqual(before);
  });

  it('refuses an offer after someone else hires them', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    const talks = open(db, garageId, id);
    db.run("UPDATE executive SET status = 'employed', left_on = NULL WHERE id = ?", [id]);
    expect(() => offerExecutiveContract(db, talks.id, { salary: 10_000_000, years: 2 })).toThrow(
      /no longer on the job market/,
    );
  });

  it('refuses someone not on offer', () => {
    const { db, garageId } = fresh();
    expect(() => open(db, garageId, 999999)).toThrow(/no such executive on offer/);
  });

  it('refuses when there is no free slot', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    db.run('UPDATE garage SET prestige = 1 WHERE id = ?', [garageId]);
    expect(() => open(db, garageId, id)).toThrow(/needs prestige/);
  });
});

describe('someone who has been through more than one garage', () => {
  const rival = (db: Database) =>
    Number(scalar(db, 'SELECT MIN(id) FROM garage WHERE is_player = 0'));
  /** Talks with the first newcomer that end with them walking away; returns their id. */
  const walkNewcomer = (db: Database, garageId: number): number => {
    const talks = openExecutiveNegotiation(db, garageId, 'finance_director', 0);
    let outcome = offerExecutiveContract(db, talks.id, { salary: 0, years: 1 });
    while (outcome.kind === 'countered')
      outcome = offerExecutiveContract(db, talks.id, { salary: 0, years: 1 });
    return talks.executiveId;
  };

  it('shows a newcomer who walked away as a reading in the Registry', () => {
    const { db, garageId } = fresh();
    const id = walkNewcomer(db, garageId);
    const profile = personProfile(db, 'executive', id);
    expect(profile.kind === 'executive' && profile.skill.reading.kind).not.toBe('exact');
  });

  it('does not offer as a newcomer someone a rival has since hired', () => {
    const { db, garageId } = fresh();
    const id = walkNewcomer(db, garageId);
    const name = String(scalar(db, `SELECT name FROM executive WHERE id = ${id}`));
    db.run(
      `UPDATE executive SET garage_id = ?, status = 'left', left_on = '2030-06-01',
              left_reason = 'contract', hired_on = '2029-02-01', salary = 90000 WHERE id = ?`,
      [rival(db), id],
    );
    expect(executiveCandidates(db, garageId, 'finance_director').map((c) => c.name)).not.toContain(
      name,
    );
  });

  it('still shows a former employee exactly after they have worked for a rival', () => {
    const { db, garageId } = fresh();
    const id = onTheMarket(db, 'Ada');
    const talks = openExecutiveMarketNegotiation(db, garageId, 'finance_director', id);
    offerExecutiveContract(db, talks.id, { salary: 10_000_000, years: 2 });
    db.run(
      `UPDATE executive SET garage_id = ?, status = 'left', left_on = '2030-06-01',
              left_reason = 'contract' WHERE id = ?`,
      [rival(db), id],
    );
    const [view] = executiveMarketViews(db, garageId, 'finance_director');
    expect(view!.skill).toEqual({ kind: 'exact', value: 60 });
  });
});
