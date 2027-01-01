# Car names and manufacturer breaks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Every career names its car makers and models from its seed, and makers of cars take breaks.

**Architecture:** A pure naming function in `src/sim` runs when a new world is saved. Breaks reuse `company_break` (schema version 68 already accepts `manufacturer`), and the dealer skips a maker that is away.

**Tech Stack:** TypeScript, SQL.js, Vitest, fast-check.

**Spec:** [M8 slice 1 design](../specs/2027-01-01-m8-slice-1-design.md), "Maker and model names, and manufacturer breaks".

## Global Constraints

- Branch `m8/car-names` from `feature/0.4.x`; the pull request targets it.
- No new migration and no new dependency. Stable ids and saves that exist keep their names.
- Words are invented: no real brands, models or surnames, and no name in `denyNames`.
- Randomness only from `names:manufacturer:<stableId>`, `names:model:<stableId>` and `company:manufacturer:<id>:<year>`.
- Randomised car figures ("Randomised parts and cars" in the design document) are not part of this.

## Review Focus

1. A save from before keeps every maker and model name.
2. Two makers or two models never share a name, for any seed.
3. The unique model and its maker keep their names.
4. A dealer always has a starter-tier car to sell.
5. A maker on a break takes no new business, but its cars still race, sell used and can be dealt in.

---

### Task 1: Names from the seed

**Files:** modify `data/names/cars.json`, `src/sim/worldgen/data.ts`, `src/db/world.ts`; create `src/sim/carNaming.ts` and its test.

**Interfaces:** `nameCars(seed: string): { makers: Map<string, string>; models: Map<string, string> }`, keyed by stable id. A model's name is its maker's name, a space, then its own.

- [ ] Add failing tests: the same seed gives the same names (property); names are unique and miss the deny list (property); every country of `data/manufacturers.json` has enough combinations for twice its makers and models; the unique model and its maker keep the data names; a new world stores the names.
- [ ] Add a `countries` key to `cars.json`, with maker and model word lists and patterns for AU, DE, FR, GB, IT, JP, KR, SE and US. Keep the existing keys.
- [ ] Write the function; `persistWorld` stores what it returns.
- [ ] Update tests that expect the data names in a new career; commit.

### Task 2: Manufacturers take breaks

**Files:** modify `src/db/companies.ts`, `src/db/market.ts`, `src/db/deals.ts`; create a manufacturer break database test.

- [ ] Add failing tests: over many years no maker is gone for good and a starter-tier model is always on sale; a maker with a deal stays; a maker on a break is not at the dealer, cannot be bought new or dealt with (also in talks opened before it left), and its cars keep their used value.
- [ ] `CompanyKind` gains `'manufacturer'`; `rollBreaks` considers them with both guards.
- [ ] `modelsOnSale`, `dealerOffers` and `buyNewCar` skip or refuse a maker on a break; `openDealNegotiation` and `offerDeal` refuse one.
- [ ] Run the tests; commit.

### Task 3: Documents

- [ ] Update the design document, `CHANGELOG.md` and `docs/DATA_FILES.md`.
- [ ] Run lint, typecheck, test, the documents checks, build and browser tests; commit.
