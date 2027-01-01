# Job market executives Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The player can hire executives from the job market, beside the newcomers already on offer.

**Architecture:** A market person's `executive` row is not touched while talks are open: it stays `status = 'left'` and changes only if they accept. That keeps their `left_on`, `left_reason` and garage without a migration. Newcomers keep the `candidate` status they use today.

**Tech Stack:** TypeScript, SQL.js, Zustand, React, Vitest.

**Spec:** [M8 slice 1 design](../specs/2027-01-01-m8-slice-1-design.md), "Executives on the job market". This is pull request 1 of 3. Part makers and names get their own plans.

## Global Constraints

- Work on a branch from `feature/0.4.x`; the pull request targets `feature/0.4.x`.
- No new migration and no new dependency.
- Randomness only from named streams in `src/sim`.
- Player text only in `locales/en.json`, Australian English, no em dashes.
- Skill and asking salary of anyone not employed by the player are readings, never the truth.
- `track()` data carries categories, counts and amounts only, never names.
- Commits are Conventional Commits, signed off with `git commit -s`.

## Review Focus

1. A computer garage hires the person while the player's talks are open: the offer is refused (Task 2).
2. A newcomer walks away, then appears on the job market in the same year: they are not offered again (Task 1).
3. The list changes between drawing the screen and the click: talks open by id and refuse anyone not currently offered (Task 2).
4. The garage has no free slot: talks are refused (Task 2).
5. Someone who worked for the player before is shown with exact skill, as mechanics are (Task 1).

---

### Task 0: Baseline

- [ ] Run `git switch -c m8/executive-market feature/0.4.x`.
- [ ] Run `pnpm install --frozen-lockfile`, then `pnpm lint && pnpm typecheck && pnpm test`. Expected: all pass. If one fails, stop and report it before changing code.

### Task 1: The three on offer from the market

**Files:**

- Modify: `src/sim/jobs.ts`, `src/db/executives.ts`
- Test: `tests/sim/jobs.test.ts` (create or extend), `tests/db/execmarket.test.ts` (create)

**Interfaces:**

- Produces in `src/sim/jobs.ts`: `drawFromMarket<T extends { id: number; name: string }>(seed: string, key: string, pool: readonly T[], relationshipOf: (p: T) => number, offers: number): T[]`
- Produces in `src/db/executives.ts`: `executiveMarketViews(db: Database, garageId: number, role: ExecutiveRole): (ExecutiveOfferView & { id: number })[]`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/sim/jobs.test.ts
const pool = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `P${i}` }));

it('draws at most the number asked, without repeats, by name, the same for the same seed', () => {
  fc.assert(
    fc.property(fc.string(), fc.integer({ min: 0, max: 10 }), (seed, n) => {
      const some = pool.slice(0, n);
      const got = drawFromMarket(seed, 'k', some, () => 0, 3);
      expect(got.length).toBe(Math.min(3, n));
      expect(new Set(got.map((p) => p.id)).size).toBe(got.length);
      expect(got.map((p) => p.name)).toEqual(got.map((p) => p.name).sort());
      expect(drawFromMarket(seed, 'k', some, () => 0, 3)).toEqual(got);
    }),
  );
});

it('keeps the others when someone not drawn leaves the pool', () => {
  const got = drawFromMarket('s', 'k', pool, () => 0, 3);
  const gone = pool.find((p) => !got.some((g) => g.id === p.id))!;
  expect(
    drawFromMarket(
      's',
      'k',
      pool.filter((p) => p !== gone),
      () => 0,
      3,
    ),
  ).toEqual(got);
});
```

In `tests/db/execmarket.test.ts`, copy `setup` and `fresh()` from `tests/db/executives.test.ts` and add:

```ts
/** Puts a person on the job market, last employed by a computer garage (or the one given). */
function onTheMarket(db: Database, name: string, skill = 60, garageId?: number): number {
  const from = garageId ?? Number(scalar(db, 'SELECT MIN(id) FROM garage WHERE is_player = 0'));
  db.run(
    `INSERT INTO executive (garage_id, role, name, birth_year, skill, status, salary, start_year, end_year, hired_on, left_on, left_reason)
     VALUES (?, 'finance_director', ?, 1980, ?, 'left', 100000, 2029, 2030, '2029-02-01', '2030-06-01', 'dismissed')`,
    [from, name, skill],
  );
  return Number(scalar(db, 'SELECT MAX(id) FROM executive'));
}
```

Tests, each with a fixed seed:

- `offers at most three from the market, as readings`: insert five; `executiveMarketViews(...)` has length 3 and every `skill` reading holds the true skill.
- `leaves out someone retired, dead or out of work too long`: rows with `left_reason = 'retired'`, `'died'` and `left_on = '2027-06-01'` give an empty list.
- `leaves out someone who walked away from this garage this year`: open talks with a newcomer for `finance_director`, offer `{ salary: 0, years: 1 }` until the outcome is `walked`; no view has that newcomer's id.
- `shows someone who worked here before exactly`: `onTheMarket(db, 'Old Hand', 60, garageId)` gives `skill` equal to `{ kind: 'exact', value: 60 }`.

- [ ] **Step 2: Run them.** `pnpm test jobs execmarket`. Expected: FAIL, functions not defined.
- [ ] **Step 3: Implement.** `drawFromMarket` gives each person the score `-ln(1 - u) / w`, with `u` from the stream `<key>:<id>` and `w = 1 + max(0, relationship) / companyBalance.relationshipScale`; it keeps the `offers` lowest and sorts them by name (`localeCompare(..., 'en')`). `executiveMarketViews` builds the pool from `marketExecutives` less anyone with a `walked` `executive_contract` negotiation with this garage in this year, uses key `exec-market:<garage>:<role>:<year>` and `executiveData.offersPerRole`, reads skill with `readCandidateSkill(ctx, 'executive:<role>:<name>', skill, worked)` where `worked` is the row's `garage_id` equalling this garage with `hired_on` set, and asks `askFromSkill(reading, fairSalaryFor(skill), fairSalaryFor)`.
- [ ] **Step 4: Run them.** Expected: PASS.
- [ ] **Step 5: Commit** with `feat: three executives from the job market are on offer for a role`.

### Task 2: Talks with a market executive

**Files:**

- Modify: `src/db/executives.ts` (`openExecutiveNegotiation`, `offerExecutiveContract`)
- Test: `tests/db/execmarket.test.ts`

**Interfaces:**

- Consumes: `executiveMarketViews` from Task 1.
- Produces: `openExecutiveMarketNegotiation(db: Database, garageId: number, role: ExecutiveRole, executiveId: number): Negotiation & { executiveId: number }`
- `openExecutiveNegotiation` and `offerExecutiveContract` keep their signatures.

- [ ] **Step 1: Write the failing tests** (prestige set to 10 unless stated)

```ts
const row = (db: Database, id: number) =>
  db.exec(`SELECT garage_id, status, left_on, left_reason FROM executive WHERE id = ${id}`)[0]!
    .values[0];
```

- `hires them on the same id`: offer `{ salary: 10_000_000, years: 2 }`; outcome `accepted`; the row is this garage, `employed`, `left_on` and `left_reason` null; the executive count is unchanged.
- `leaves them as they were when they walk`: `row()` after a `walked` outcome equals `row()` before; opening again throws `/walked away/`.
- `leaves them as they were when talks are abandoned`: open, then open newcomer talks for the same role; `row()` is unchanged and still exists.
- `refuses an offer after someone else hires them`: open, set their row `employed` at another garage, then `offerExecutiveContract` throws `/no longer on the job market/`.
- `refuses someone not on offer`: `openExecutiveMarketNegotiation(db, garageId, 'finance_director', 999999)` throws `/no such executive on offer/`.
- `refuses when there is no free slot`: prestige 0 throws `/needs prestige/`.

- [ ] **Step 2: Run them.** Expected: FAIL, function not defined.
- [ ] **Step 3: Implement.** Move the shared checks (garage, built role, free slot, empty role, stale open talks) and the negotiation insert into private helpers used by both open functions. A market person gets no new row. In `offerExecutiveContract`: read the person first and throw `This executive is no longer on the job market.` unless they are `candidate` or `left` and still on the market; on `walk`, update the row only if it is `candidate`; on accept, also set `garage_id`, `left_on = NULL` and `left_reason = NULL`.
- [ ] **Step 4: Run** `pnpm test execmarket executives business candidatefog`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat: the player can negotiate with an executive from the job market`.

### Task 3: Screen, store, text and documents

**Files:**

- Modify: `src/state/career.store.ts`, `src/ui/shell/ExecutivesSection.tsx`, `locales/en.json`, `docs/GAME_DESIGN_DOCUMENT.md` ("Executives (built)" paragraph), `CHANGELOG.md`

**Interfaces:**

- Consumes: `executiveMarketViews`, `openExecutiveMarketNegotiation`.
- Produces: `executiveOffers: { role; offers; market: (ExecutiveOfferView & { id: number })[] }[]` and `negotiateMarketExecutive(role: ExecutiveRole, executiveId: number): Promise<void>` in the store.

- [ ] **Step 1: Store.** Fill `market`, add the action (same shape as `negotiateExecutive`) and report `trackDesign(undefined, 'Executive', 'MarketTalks', role)`.
- [ ] **Step 2: Screen.** Move the candidate row into a `CandidateRow` component in the same file, and under each role's newcomers show the market list with the heading `t('executive.market')`, only when it is not empty. Its buttons follow the same `busy || full` rule.
- [ ] **Step 3: Text.** Add `"executive.market": "From the job market"`.
- [ ] **Step 4: Documents.** In the GDD say that up to three people from the job market are offered for each empty role, drawn for the year with a good relationship favoured, and that talks that fail leave them on the market. Add under `[Unreleased]`, `### Added`: `- You can now hire executives from the job market: people let go or out of contract, listed beside the newcomers for each role.`
- [ ] **Step 5: Verify.** `pnpm lint && pnpm typecheck && pnpm test && pnpm format:check`, then `pnpm build && pnpm test:e2e`, then `pnpm docs:lint && pnpm docs:style && pnpm docs:check`. Expected: all pass, except a `docs:check` failure that `main` already has (report it).
- [ ] **Step 6: See it.** Run `pnpm dev`, start a career, and check the list in the Staff panel's Executives tab once someone is on the market (a second season, or a dismissed executive).
- [ ] **Step 7: Commit** with `feat: show job market executives in the Staff panel`. Push and open the pull request only after the owner says so.
