// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { Database } from 'sql.js';
import type { AmountRange, Reading } from '../sim/scouting';
import {
  BUILT_ROLES,
  executiveOffers,
  executiveSlots,
  fairSalaryFor,
  poachChance,
  retirementAge,
  salaryPerRound,
  type ExecutiveOffer,
  type ExecutiveRole,
} from '../sim/executives';
import {
  contractValue,
  leverageFrom,
  patienceFor,
  relationshipChange,
  respond,
  termsForValue,
  walkAwayValue,
} from '../sim/negotiation';
import { drawFromMarket, onMarket } from '../sim/jobs';
import { createRng } from '../sim/rng';
import { executiveData } from '../sim/worldgen/data';
import { garageBonuses } from './bonuses';
import { readCareer } from './career';
import { all } from './entries';
import { askFromSkill, knowledgeContext, readCandidateSkill } from './knowledge';
import { adjustRelationship, relationshipScore, type Negotiation } from './negotiation';

export interface Executive {
  id: number;
  role: ExecutiveRole;
  name: string;
  age: number;
  skill: number;
  salary: number;
  salaryPerRound: number;
  endYear: number;
  /** 0 to 100; it moves the executive's effect a few points either way. */
  morale: number;
}

const yearOf = (db: Database): number => {
  const career = readCareer(db);
  if (!career) throw new Error('There is no career in this database.');
  return Number(career.gameDate.slice(0, 4));
};

/** The executives a garage employs now. */
export function garageExecutives(db: Database, garageId: number): Executive[] {
  const year = yearOf(db);
  return all(
    db,
    `SELECT id, role, name, birth_year, skill, salary, end_year, morale FROM executive
      WHERE garage_id = ? AND status = 'employed' ORDER BY id`,
    [garageId],
  ).map((r) => ({
    id: r.id as number,
    role: r.role as ExecutiveRole,
    name: r.name as string,
    age: year - (r.birth_year as number),
    skill: r.skill as number,
    salary: r.salary as number,
    salaryPerRound: salaryPerRound(r.salary as number),
    endYear: r.end_year as number,
    morale: r.morale as number,
  }));
}

/** What a garage pays its executives for one round. */
export function roundSalaries(db: Database, garageId: number): number {
  return garageExecutives(db, garageId).reduce((sum, e) => sum + e.salaryPerRound, 0);
}

/** How many executive roles a garage may fill (from its prestige) and how many it fills. */
export function executiveCapacity(db: Database, garageId: number): { slots: number; used: number } {
  const garage = all(db, 'SELECT prestige FROM garage WHERE id = ?', [garageId])[0];
  if (!garage) throw new Error(`There is no garage ${garageId}.`);
  return {
    slots: executiveSlots(garage.prestige as number),
    used: garageExecutives(db, garageId).length,
  };
}

/**
 * The executives of a role on the job market: let go, with a contract that ran out or between jobs,
 * and not retired, dead, poached or at retirement age, nor out of work for two full seasons.
 */
export function marketExecutives(
  db: Database,
  role: ExecutiveRole,
): { id: number; name: string; skill: number; salary: number }[] {
  const year = yearOf(db);
  return all(
    db,
    `SELECT id, name, skill, salary, birth_year, left_on, left_reason FROM executive
      WHERE role = ? AND status = 'left' AND left_on IS NOT NULL ORDER BY id`,
    [role],
  )
    .filter((r) =>
      onMarket(
        'executive',
        {
          reason: (r.left_reason as string | null) ?? null,
          leftYear: Number(String(r.left_on).slice(0, 4)),
          age: year - (r.birth_year as number),
        },
        year,
      ),
    )
    .map((r) => ({
      id: r.id as number,
      name: r.name as string,
      skill: r.skill as number,
      salary: r.salary as number,
    }));
}

/**
 * The executives on offer for a role. They come from the career's seed, the garage, the role and
 * how many executives the garage has ever taken on in it, so the same offers wait until one is hired.
 */
export function executiveCandidates(
  db: Database,
  garageId: number,
  role: ExecutiveRole,
): ExecutiveOffer[] {
  const career = readCareer(db);
  if (!career) throw new Error('There is no career in this database.');
  const hired = Number(
    all(
      db,
      "SELECT COUNT(*) AS n FROM executive WHERE garage_id = ? AND role = ? AND status <> 'candidate'",
      [garageId, role],
    )[0]!.n,
  );
  const rng = createRng(career.masterSeed).stream(`exec:${garageId}:${role}:${hired}`);
  // The count falls when someone moves on to another garage, which brings an old draw back, so
  // anyone who is already a person in the role is left out rather than offered twice.
  const known = new Set(
    all(db, "SELECT name FROM executive WHERE role = ? AND status <> 'candidate'", [role]).map(
      (r) => r.name as string,
    ),
  );
  return executiveOffers(rng, role).filter((o) => !known.has(o.name));
}

/** An executive on offer as the player sees them: the skill and the asking salary are readings, never the truth. */
export interface ExecutiveOfferView {
  role: ExecutiveRole;
  name: string;
  age: number;
  skill: Reading;
  /** 0 to 100: how well the player knows them. */
  knowledge: number;
  /** The asking salary a year, worked from the skill reading (one amount once the skill is exact). */
  salary: AmountRange;
}

/** The executives on offer for a role, as the player reads them (same order as `executiveCandidates`). */
export function executiveCandidateViews(
  db: Database,
  garageId: number,
  role: ExecutiveRole,
): ExecutiveOfferView[] {
  const ctx = knowledgeContext(db, garageId);
  return executiveCandidates(db, garageId, role).map((o) => {
    const read = readCandidateSkill(ctx, `executive:${role}:${o.name}`, o.skill);
    return {
      role: o.role,
      name: o.name,
      age: o.age,
      skill: read.reading,
      knowledge: read.knowledge,
      salary: askFromSkill(read.reading, o.salary, fairSalaryFor),
    };
  });
}

/**
 * The executives from the job market on offer to a garage for a role: up to three, drawn for the
 * year, as the player reads them. Anyone who walked away from this garage this year is left out.
 */
export function executiveMarketViews(
  db: Database,
  garageId: number,
  role: ExecutiveRole,
): (ExecutiveOfferView & { id: number })[] {
  const career = readCareer(db);
  if (!career) throw new Error('There is no career in this database.');
  const year = yearOf(db);
  const walked = new Set(
    all(
      db,
      `SELECT party_b_id FROM negotiation
        WHERE kind = 'executive_contract' AND status = 'walked' AND window = ? AND party_a_id = ?`,
      [String(year), garageId],
    ).map((r) => r.party_b_id as number),
  );
  const pool = marketExecutives(db, role).filter((p) => !walked.has(p.id));
  const drawn = drawFromMarket(
    career.masterSeed,
    `exec-market:${garageId}:${role}:${year}`,
    pool,
    (p) => relationshipScore(db, { type: 'garage', id: garageId }, { type: 'executive', id: p.id }),
    executiveData.offersPerRole,
  );
  const ctx = knowledgeContext(db, garageId);
  return drawn.map((p) => {
    const row = all(db, 'SELECT birth_year, garage_id, hired_on FROM executive WHERE id = ?', [
      p.id,
    ])[0]!;
    // Their last employer, or any contract they ever accepted here.
    const worked =
      (row.garage_id === garageId && row.hired_on !== null) ||
      all(
        db,
        `SELECT 1 AS n FROM negotiation WHERE kind = 'executive_contract' AND status = 'accepted'
            AND party_a_id = ? AND party_b_id = ? LIMIT 1`,
        [garageId, p.id],
      ).length > 0;
    const read = readCandidateSkill(ctx, `executive:${role}:${p.name}`, p.skill, worked);
    return {
      id: p.id,
      role,
      name: p.name,
      age: year - (row.birth_year as number),
      skill: read.reading,
      knowledge: read.knowledge,
      salary: askFromSkill(read.reading, fairSalaryFor(p.skill), fairSalaryFor),
    };
  });
}

/** Refuses talks the garage cannot finish: no such garage, an unbuilt role, no slot or a filled role. */
function garageForTalks(db: Database, garageId: number, role: ExecutiveRole): { prestige: number } {
  const garage = all(db, 'SELECT id, prestige, kind, closed_year FROM garage WHERE id = ?', [
    garageId,
  ])[0];
  if (!garage || garage.kind !== 'racing' || garage.closed_year !== null)
    throw new Error(`There is no racing garage ${garageId}.`);
  if (!BUILT_ROLES.includes(role)) throw new Error('That role cannot be filled yet.');
  const capacity = executiveCapacity(db, garageId);
  if (capacity.used >= capacity.slots)
    throw new Error(
      capacity.slots === 0
        ? `A garage needs prestige ${executiveData.firstSlotPrestige} to appoint an executive.`
        : 'The garage has no free executive slot for its prestige.',
    );
  if (garageExecutives(db, garageId).some((e) => e.role === role))
    throw new Error('The garage already has an executive in that role.');
  return { prestige: garage.prestige as number };
}

/**
 * A negotiation the player walked away from without finishing starts over. A newcomer's row goes
 * with it; someone from the job market keeps theirs, untouched.
 */
function dropOpenTalks(db: Database, garageId: number, role: ExecutiveRole): void {
  const open = all(
    db,
    `SELECT n.id, n.party_b_id FROM negotiation n JOIN executive x ON x.id = n.party_b_id
      WHERE n.kind = 'executive_contract' AND n.status = 'open' AND n.party_a_id = ? AND x.role = ?`,
    [garageId, role],
  )[0];
  if (!open) return;
  db.run('DELETE FROM offer WHERE negotiation_id = ?', [open.id as number]);
  db.run('DELETE FROM negotiation WHERE id = ?', [open.id as number]);
  db.run("DELETE FROM executive WHERE id = ? AND status = 'candidate'", [
    open.party_b_id as number,
  ]);
}

function startTalks(
  db: Database,
  garageId: number,
  prestige: number,
  executiveId: number,
  skill: number,
): Negotiation & { executiveId: number } {
  const fair = fairSalaryFor(skill);
  const relationship = relationshipScore(
    db,
    { type: 'garage', id: garageId },
    { type: 'executive', id: executiveId },
  );
  const bonuses = garageBonuses(db, garageId);
  const walkAway = walkAwayValue(fair, 'wants_more', {
    // The executive is the stronger party when their skill outweighs the garage's prestige.
    leverage: leverageFrom(skill, prestige) - bonuses.leverage,
    relationship,
    rivalInterest: 0,
  });
  const patience = patienceFor(relationship) + (bonuses.extraPatience ? 1 : 0);
  db.run(
    `INSERT INTO negotiation (kind, window, party_a_type, party_a_id, party_b_type, party_b_id, patience_left, fair_value, walk_away)
     VALUES ('executive_contract', ?, 'garage', ?, 'executive', ?, ?, ?, ?)`,
    [String(yearOf(db)), garageId, executiveId, patience, fair, walkAway],
  );
  const id = Number(all(db, 'SELECT MAX(id) AS n FROM negotiation')[0]!.n);
  return { id, patience, fairValue: Math.round(fair), executiveId };
}

const WALKED_AWAY = 'This executive has walked away and will not negotiate again this year.';

/**
 * Starts a negotiation with one of the newcomers on offer. The garage needs a free slot for its
 * prestige and the role must be empty and built. The executive's hidden walk-away salary comes from
 * their skill, their standing against the garage's prestige and their relationship, and the
 * garage's own Contracts Director improves its side.
 */
export function openExecutiveNegotiation(
  db: Database,
  garageId: number,
  role: ExecutiveRole,
  offer: number,
): Negotiation & { executiveId: number } {
  const year = yearOf(db);
  const garage = garageForTalks(db, garageId, role);
  const chosen = executiveCandidates(db, garageId, role)[offer];
  if (!chosen) throw new Error('There is no such executive on offer.');
  dropOpenTalks(db, garageId, role);
  const walked = all(
    db,
    `SELECT 1 AS n FROM negotiation n JOIN executive x ON x.id = n.party_b_id
      WHERE n.kind = 'executive_contract' AND n.window = ? AND n.status = 'walked'
        AND n.party_a_id = ? AND x.name = ? LIMIT 1`,
    [String(year), garageId, chosen.name],
  );
  if (walked.length > 0) throw new Error(WALKED_AWAY);

  db.exec('BEGIN');
  try {
    db.run(
      "INSERT INTO executive (garage_id, role, name, birth_year, skill, status) VALUES (?, ?, ?, ?, ?, 'candidate')",
      [garageId, role, chosen.name, year - chosen.age, chosen.skill],
    );
    const executiveId = Number(all(db, 'SELECT MAX(id) AS n FROM executive')[0]!.n);
    const talks = startTalks(db, garageId, garage.prestige, executiveId, chosen.skill);
    db.exec('COMMIT');
    return talks;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

/**
 * Starts a negotiation with someone on offer from the job market. Their row stays as it is until
 * they accept. Refuses what `openExecutiveNegotiation` refuses, and anyone not on offer.
 */
export function openExecutiveMarketNegotiation(
  db: Database,
  garageId: number,
  role: ExecutiveRole,
  executiveId: number,
): Negotiation & { executiveId: number } {
  const garage = garageForTalks(db, garageId, role);
  const walked = all(
    db,
    `SELECT 1 AS n FROM negotiation
      WHERE kind = 'executive_contract' AND window = ? AND status = 'walked'
        AND party_a_id = ? AND party_b_id = ? LIMIT 1`,
    [String(yearOf(db)), garageId, executiveId],
  );
  if (walked.length > 0) throw new Error(WALKED_AWAY);
  if (!executiveMarketViews(db, garageId, role).some((v) => v.id === executiveId))
    throw new Error('There is no such executive on offer.');
  const skill = Number(
    all(db, 'SELECT skill FROM executive WHERE id = ?', [executiveId])[0]!.skill,
  );
  dropOpenTalks(db, garageId, role);

  db.exec('BEGIN');
  try {
    const talks = startTalks(db, garageId, garage.prestige, executiveId, skill);
    db.exec('COMMIT');
    return talks;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export interface ExecutiveTerms {
  /** Salary per year. */
  salary: number;
  years: number;
}

export type ExecutiveOutcome =
  | { kind: 'accepted'; executiveId: number }
  | { kind: 'countered'; counter: ExecutiveTerms; patienceLeft: number }
  | { kind: 'walked' };

/** Makes an offer. The executive accepts, counters, or walks away. */
export function offerExecutiveContract(
  db: Database,
  negotiationId: number,
  terms: ExecutiveTerms,
): ExecutiveOutcome {
  const year = yearOf(db);
  const date = readCareer(db)!.gameDate;
  const n = all(db, "SELECT * FROM negotiation WHERE id = ? AND kind = 'executive_contract'", [
    negotiationId,
  ])[0];
  if (!n) throw new Error(`There is no negotiation ${negotiationId}.`);
  if (n.status !== 'open')
    throw new Error(`Negotiation ${negotiationId} is already ${n.status as string}.`);
  const [minYears, maxYears] = executiveData.contractYears as [number, number];
  if (
    !(terms.salary >= 0) ||
    !Number.isInteger(terms.years) ||
    terms.years < minYears ||
    terms.years > maxYears
  )
    throw new Error(
      `An executive's contract is for ${minYears} to ${maxYears} whole years at a salary of zero or more.`,
    );
  const garageId = n.party_a_id as number;
  const executiveId = n.party_b_id as number;
  const person = all(db, 'SELECT status, role FROM executive WHERE id = ?', [executiveId])[0];
  const newcomer = person?.status === 'candidate';
  if (
    !newcomer &&
    !(
      person && marketExecutives(db, person.role as ExecutiveRole).some((m) => m.id === executiveId)
    )
  )
    throw new Error('This executive is no longer on the job market.');
  const value = contractValue(terms.salary, terms.years);
  const response = respond(
    value,
    n.walk_away as number,
    'wants_more',
    n.patience_left as number,
    n.counters as number,
  );
  const round =
    Number(
      all(db, 'SELECT COUNT(*) AS c FROM offer WHERE negotiation_id = ?', [negotiationId])[0]!.c,
    ) + 1;
  const record = (outcome: 'accepted' | 'countered' | 'walked') =>
    db.run(
      "INSERT INTO offer (negotiation_id, round_no, from_side, terms, value, outcome) VALUES (?, ?, 'a', ?, ?, ?)",
      [negotiationId, round, JSON.stringify(terms), value, outcome],
    );

  db.exec('BEGIN');
  try {
    if (response.kind === 'walk') {
      record('walked');
      db.run("UPDATE negotiation SET status = 'walked', patience_left = 0 WHERE id = ?", [
        negotiationId,
      ]);
      // Someone from the job market stays on it as they were.
      if (newcomer)
        db.run("UPDATE executive SET status = 'left', left_on = ? WHERE id = ?", [
          date,
          executiveId,
        ]);
      db.exec('COMMIT');
      return { kind: 'walked' };
    }
    if (response.kind === 'counter') {
      record('countered');
      db.run('UPDATE negotiation SET patience_left = ?, counters = counters + 1 WHERE id = ?', [
        response.patienceLeft,
        negotiationId,
      ]);
      db.exec('COMMIT');
      const counter = termsForValue(response.value, terms.years);
      return {
        kind: 'countered',
        counter: { salary: counter.salary, years: terms.years },
        patienceLeft: response.patienceLeft,
      };
    }
    record('accepted');
    db.run(
      `UPDATE executive SET status = 'employed', garage_id = ?, left_on = NULL, left_reason = NULL,
              salary = ?, start_year = ?, end_year = ?, hired_on = ? WHERE id = ?`,
      [garageId, Math.round(terms.salary), year, year + terms.years - 1, date, executiveId],
    );
    db.run("UPDATE negotiation SET status = 'accepted' WHERE id = ?", [negotiationId]);
    adjustRelationship(
      db,
      { type: 'garage', id: garageId },
      { type: 'executive', id: executiveId },
      relationshipChange().keptDeal,
    );
    db.exec('COMMIT');
    return { kind: 'accepted', executiveId };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

/**
 * Lets an executive go. The garage pays half a year's salary as notice. Returns what was paid.
 */
export function dismissExecutive(db: Database, garageId: number, executiveId: number): number {
  const career = readCareer(db);
  if (!career) throw new Error('There is no career in this database.');
  const executive = garageExecutives(db, garageId).find((e) => e.id === executiveId);
  if (!executive) throw new Error('The garage does not employ this executive.');
  const notice = Math.round(executive.salary / 2);
  const cash = Number(all(db, 'SELECT cash FROM garage WHERE id = ?', [garageId])[0]!.cash);
  if (cash < notice) throw new Error('The garage cannot afford the notice pay.');
  db.exec('BEGIN');
  try {
    db.run(
      "UPDATE executive SET status = 'left', left_on = ?, left_reason = 'dismissed' WHERE id = ?",
      [career.gameDate, executiveId],
    );
    db.run(
      "INSERT INTO ledger (garage_id, round_id, date, category, amount, note) VALUES (?, NULL, ?, 'salaries', ?, 'Notice pay')",
      [garageId, career.gameDate, -notice],
    );
    db.run('UPDATE garage SET cash = cash - ? WHERE id = ?', [notice, garageId]);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return notice;
}

/**
 * Ends the contracts that ran out before a year, sends the executives who reach their retirement age
 * home and lets rivals poach some of the rest, and returns how many left. Called when a season
 * starts. Retirement and poaching come from the career's seed.
 */
export function expireExecutives(db: Database, year: number): number {
  const date = `${year}-02-01`;
  const career = readCareer(db);
  const rng = career ? createRng(career.masterSeed) : undefined;
  let left = 0;
  const leave = (id: number, reason: 'contract' | 'retired' | 'poached') => {
    db.run("UPDATE executive SET status = 'left', left_on = ?, left_reason = ? WHERE id = ?", [
      date,
      reason,
      id,
    ]);
    left++;
  };
  for (const e of all(
    db,
    "SELECT id, birth_year, skill, salary, end_year FROM executive WHERE status = 'employed' ORDER BY id",
  )) {
    const id = e.id as number;
    if ((e.end_year as number) < year) leave(id, 'contract');
    else if (
      rng &&
      year - (e.birth_year as number) >= retirementAge(rng.stream(`executive:retire:${id}`))
    )
      leave(id, 'retired');
    else if (
      rng &&
      rng.stream(`executive:poach:${id}:${year}`).float(0, 1) <
        poachChance(e.skill as number, e.salary as number)
    )
      leave(id, 'poached');
  }
  return left;
}

export interface ExecutiveDeparture {
  name: string;
  role: ExecutiveRole;
  reason: 'retired' | 'poached';
}

/** The executives a garage lost to retirement or a rival in the year that has just begun. */
export function recentDepartures(db: Database, garageId: number): ExecutiveDeparture[] {
  const year = yearOf(db);
  return all(
    db,
    `SELECT name, role, left_reason FROM executive
      WHERE garage_id = ? AND status = 'left' AND left_reason IN ('retired', 'poached')
        AND left_on >= ? ORDER BY id`,
    [garageId, `${year}-01-01`],
  ).map((r) => ({
    name: r.name as string,
    role: r.role as ExecutiveRole,
    reason: r.left_reason as 'retired' | 'poached',
  }));
}
