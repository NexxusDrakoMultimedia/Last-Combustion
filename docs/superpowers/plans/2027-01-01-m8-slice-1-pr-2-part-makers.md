# Part makers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Every part category has five makers, a garage is offered three of them each year, and makers take breaks.

**Architecture:** `data/parts.json` gains 20 makers and their parts, appended after the existing ones so ids do not move. Saves gain them on demand, as sponsors do. Breaks reuse `company_break` with a new kind.

**Tech Stack:** TypeScript, SQL.js, React, Vitest.

**Spec:** [M8 slice 1 design](../specs/2027-01-01-m8-slice-1-design.md), "Part makers".

## Global Constraints

- Branch `m8/part-makers` from `feature/0.4.x`; the pull request targets it.
- One new migration, 0068. No released migration is edited. No new dependency.
- Existing part and maker stable ids do not change.
- Maker names are invented: no real brands or surnames, and none in `denyNames`.
- Randomness only from named streams. Text only in `locales/en.json`, no em dashes.

## Review Focus

1. A save from 0.3.x loads, keeps its fitted parts and gains the new makers once only.
2. A part fitted to a car stays listed, and can be serviced, when its maker is not drawn or is on a break.
3. A category never has fewer than three makers open to any garage.
4. A maker with a deal in force does not leave.
5. A new part is never better in every number for the same price or less.

---

### Task 1: The makers and their parts

**Files:** modify `data/parts.json`, `src/sim/upgrades.ts`, the upgrades database test; create a part data test under `tests/sim/`.

**Interfaces:** `PartSupplier` gains `tier: CompanyTier` and `minPrestige: number`.

- [ ] Write failing tests: every category has five makers, at least four with `minPrestige` 0; every maker sells three grades in each category it serves; part ids are unique; the first 30 ids are as before; no part is matched or beaten in every number by another of its category and grade for the same price or less; no maker name is in the deny list.
- [ ] Generate the data: 20 makers, each serving two categories; four open and one premium maker per category. Open makers' parts are a cheaper and weaker, a stronger and dearer, or a lighter-legality variant of the existing part; premium parts are stronger and much dearer.
- [ ] Run the tests; commit.

### Task 2: Old saves and breaks

**Files:** create `src/db/migrations/0068_part_maker_breaks.ts`; modify `src/db/migrations/index.ts`, `src/db/companies.ts`; create a part maker database test under `tests/db/`.

**Interfaces:** `ensurePartMakers(db: Database): void`; `CompanyKind` gains `'part_maker'`.

- [ ] Write failing tests: a career with the new makers deleted gets them back with the same rows, once; existing `company_break` rows survive the migration; over many years no maker is gone for good, each category keeps three open makers, and a maker with a deal stays.
- [ ] Rebuild `company_break` with `kind` also accepting `part_maker` and `manufacturer`.
- [ ] `rollBreaks` considers part makers, with the two guards, from the stream `company:part_maker:<id>:<year>`.
- [ ] Run the tests; commit.

### Task 3: Three on offer

**Files:** modify `src/db/companies.ts`, `src/db/upgrades.ts`, `src/db/deals.ts`.

**Interfaces:** `partMakerOffers(db: Database, garageId: number, category: PartCategory): Set<number>` (maker row ids).

- [ ] Write failing tests: `upgradeView` lists at most three drawn makers per category, the same all year; a fitted or dealt maker is listed too; a premium maker is not drawn below its prestige; a maker on a break is not drawn, cannot be fitted or dealt with, but its fitted part stays listed.
- [ ] Draw with `drawOffers` from the stream `offers:part:<garage>:<category>:<year>`; call `ensurePartMakers` first. `fitPart` refuses only a maker on a break that the car does not already use.
- [ ] Run the tests; commit.

### Task 4: Documents

- [ ] Update the design document ("Aftermarket parts" and "Companies come and go"), `CHANGELOG.md` and `docs/DATA_FILES.md`.
- [ ] Run lint, typecheck, test and the documents checks; commit.
