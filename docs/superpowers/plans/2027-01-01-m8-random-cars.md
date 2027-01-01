# Randomised cars implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In every new career each car maker leans one way, and each model year differs slightly.

**Architecture:** Pure functions in `src/sim` draw the models and the model years from the career seed. World generation uses them, so the starting field, the `car_model` table and the tyre limits agree. Each car stores its own factory power and weight, so reads never draw anything.

**Tech stack:** TypeScript, SQL.js, Vitest, fast-check.

**Spec:** `docs/superpowers/specs/2027-01-01-m8-random-parts-design.md` ("Cars")

## Global constraints

- Randomness only from named streams of the career seed. No `Math.random()` or clock in `src/sim`.
- The next migration is 0069. No released migration is edited.
- A career started before this keeps its figures, including cars it buys later.
- The unique tier keeps its figures. The figures are public, so no fog of war applies.
- Numbers are in `data/balance.json`. Every `fc.assert` is awaited. Conventional, signed-off commits into a pull request to `feature/0.4.x`.

## One change from the spec

The spec puts model-year figures in a new table. This plan stores them on each car instead (`car.stock_ps`, `car.stock_kerb_kg`, empty meaning the model's). Two cars of one model and year still match, because both draw from the same named stream, and every reader needs only one `COALESCE` instead of a join.

## Review focus

- Fitting or removing a part rebuilds the weight from the model's figure, losing the model-year one.
- A used or new car bought in an older career gets drawn figures.
- Tyre width above the Equalizer for a car made lighter (the database refuses it).
- A screen showing the model's power or weight for a car that has its own.
- Balance tests moving.

---

### Task 1: Draw models and model years

**Files:**

- Create: `src/sim/carDraw.ts`
- Modify: `data/balance.json` (add `carDraw`), `src/sim/worldgen/data.ts` (export `carDraw`)
- Test: `tests/sim/carDraw.test.ts`

**Interfaces:**

- Produces: `drawCarModels(seed: string | number, base?: readonly CarModelData[]): CarModelData[]` (same ids and order) and `factorySpec(seed, model: { id: string; tier: string; ps: number; kerbKg: number }, year: number): { ps: number; kerbKg: number }`, where `CarModelData` is the type of `carModels`.

```json
"carDraw": { "leaning": { "power": 0.03, "weight": 0.02, "price": 0.03 }, "yearSpread": 0.02 }
```

Rules:

- One stream per maker, `cars:leaning:<manufacturer id>`, picks `power` (ps up), `weight` (kerb down) or `price` (new price down, to the nearest 100).
- One stream per model and year, `cars:year:<model id>:<year>`, multiplies ps and kerb each by `1 + rng.int(-20, 20) / 1000`, rounded to integers.
- `maxTyreMm` is `equalizerMm(kerbKg, layout)` where the weight changed.
- The unique tier is returned unchanged by both.

- [ ] **Step 1: Write the failing tests:**

```ts
it('gives the same figures for the same seed', () => {});
it('gives different careers different models', () => {});
it('moves exactly one of power, weight or price per maker, the same way for all its models', async () => {});
it('keeps a model year within the spread and gives one model and year one answer', async () => {});
it('leaves the unique tier alone', () => {});
```

Each body is written out in full with `fc.property` over seeds where the name says "per maker" or "within the spread".

- [ ] **Step 2:** `pnpm exec vitest run tests/sim/carDraw.test.ts`. Expected: FAIL, no module.
- [ ] **Step 3:** Write `src/sim/carDraw.ts` to the rules.
- [ ] **Step 4:** Same command. Expected: PASS.
- [ ] **Step 5:** Commit `feat: draw car figures from the career seed`.

### Task 2: Use them in a new world

**Files:**

- Create: `src/db/migrations/0069_car_factory_figures.ts`
- Modify: `src/db/migrations/index.ts`, `src/sim/worldgen/types.ts` (`Car.ps`, `World.carModels`), `src/sim/worldgen/index.ts`, `src/db/world.ts`
- Test: `tests/db/carfigures.test.ts`

**Interfaces:**

- Consumes: Task 1.
- Produces: `car.stock_ps INTEGER`, `car.stock_kerb_kg INTEGER`, `career.spec_draw INTEGER NOT NULL DEFAULT 0` (1 for a career created with this code).

- [ ] **Step 1: Failing tests:** a new career's `car_model` rows equal `drawCarModels(seed)`; each starting car's `stock_ps`, `stock_kerb_kg` and `kerb_kg_current` equal `factorySpec` for its model and year; no tyre is wider than the Equalizer allows; a save migrated from schema 68 has `spec_draw = 0` and empty stock figures.
- [ ] **Step 2:** `pnpm exec vitest run tests/db/carfigures.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Add the migration (same shape as 0068), draw in `generateWorld`, and have `persistWorld` write the models, the stock figures and `spec_draw = 1`.
- [ ] **Step 4:** `pnpm test && pnpm typecheck`. Expected: PASS, including `tests/sim/prelim.test.ts` unloosened.
- [ ] **Step 5:** Commit `feat: give a new world its own car figures`.

### Task 3: Cars bought later, and every reader

**Files:**

- Create: `src/db/carfigures.ts`
- Modify: `src/db/market.ts` (`buyNewCar`, `createUsedCar`), `src/db/entries.ts`, `src/db/upgrades.ts` (`carRow`, `refit`), any screen found in Step 4
- Test: `tests/db/carfigures.test.ts`

**Interfaces:**

- Produces: `stockFigures(db, model: { stableId: string; tier: string; ps: number; kerbKg: number }, year: number): { ps: number; kerbKg: number; drawn: boolean }` (`drawn` false, and the model's figures, when `spec_draw = 0`).

- [ ] **Step 1: Failing tests:** a new and a used car bought in a new career carry `factorySpec` figures; in a career with `spec_draw = 0` they carry none; fitting then removing a part returns the car to its own stock weight; `loadEntries` gives the car's own power.
- [ ] **Step 2:** Run the test file. Expected: FAIL.
- [ ] **Step 3:** Write `stockFigures`, use it where cars are made, and read `COALESCE(c.stock_ps, m.base_ps)` and `COALESCE(c.stock_kerb_kg, m.base_kerb_kg)` everywhere a car's figures are used.
- [ ] **Step 4:** `grep -rnE "base_ps|base_kerb_kg" src` and account for every hit. Then `pnpm test && pnpm typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: keep each car's factory figures`.

### Task 4: Documents, checks and pull request

- [ ] **Step 1:** GDD "Randomised parts and cars" (cars built), CHANGELOG ("Car makers lean toward power, low weight or price, and model years differ a little."), `docs/DATA_FILES.md` (`carDraw`), `docs/ARCHITECTURE.md`.
- [ ] **Step 2:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e && pnpm docs:lint && pnpm docs:style`. Expected: PASS.
- [ ] **Step 3:** Commit `docs: record randomised cars`, one fresh review, fix, push, pull request into `feature/0.4.x`.
