# Randomised parts implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every new career draws its own part figures, with every gain paid for, and no part simply the best.

**Architecture:** A pure function in `src/sim` turns the data's parts and the career seed into the career's parts. World creation writes them into the existing `part` table, and the database code reads parts from that table instead of `data/parts.json`. No migration.

**Tech stack:** TypeScript, SQL.js, Vitest, fast-check.

**Spec:** `docs/superpowers/specs/2027-01-01-m8-random-parts-design.md`

**Decided by the owner (2027-01-01):** built in one session with the rates below as written, then one fresh review. On hold until the owner says to start.

## Global constraints

- Randomness only from named streams of the career seed (`createRng(seed).stream(name)`). No `Math.random()` or clock in `src/sim`.
- No migration, and no released migration edited.
- A career started before this keeps its part figures.
- Numbers are in `data/balance.json`. Australian English, no em dashes, no hard-coded UI text.
- Every `fc.assert` is awaited. Commits are Conventional Commits, signed off, into a pull request to `feature/0.4.x`.

## Review focus

- A part with no legality cost or weight gains one it should not have (a zero figure must stay zero).
- Rounding leaves one part beating another after the last pass.
- A screen or calculation still reading `data/parts.json` figures (servicing cost, race entry, scrutineering, shop price).
- An older save, where parts added by `ensurePartMakers` must keep data figures.
- A spread so wide that a street part beats a sport part of its category.

---

### Task 1: Draw a career's parts

**Files:**

- Create: `src/sim/partDraw.ts`
- Modify: `data/balance.json` (add `upgrades.draw`)
- Test: `tests/sim/partDraw.test.ts`

**Interfaces:**

- Produces: `drawParts(seed: string | number, base?: readonly PartData[]): PartData[]` (same ids and order as `base`, which defaults to `parts`), `partValue(p: PartData): number`, `beats(a: PartData, b: PartData): boolean` (same category and grade, at least as good in every figure, better in one, and `a.price <= b.price`).

`data/balance.json`, under `upgrades`:

```json
"draw": {
  "spread": 0.15,
  "leaning": 0.08,
  "rates": {
    "psPct": 100, "deltaGrip": 100, "deltaHandling": 100, "deltaTraction": 100,
    "deltaKg": -0.1, "tyreMm": 0.1, "legalityCost": -0.05
  }
}
```

Rules the code follows:

- One stream per part, `parts:draw:<part id>`, one per maker, `parts:leaning:<supplier id>`.
- Each non-zero figure is multiplied by `1 + rng.int(-150, 150) / 1000` (the spread). A zero stays zero.
- A maker's leaning is one of `power` (psPct up), `weight` (deltaKg lower), `handling` (deltaHandling up), `legality` (legalityCost lower) or `price` (price lower), by `leaning`.
- Rounding: psPct, grip, handling and traction to 3 decimals; deltaKg, tyreMm and legalityCost to integers (legalityCost never below 0); price to the nearest 10.
- Price is `base.price * partValue(drawn) / partValue(base)`, then the leaning for `price`.
- Last pass: while any part `beats` another, set its price to the beaten part's price plus 10.

- [ ] **Step 1: Write the failing tests** in `tests/sim/partDraw.test.ts`:

```ts
it('gives the same parts for the same seed', () => {
  expect(drawParts('a')).toEqual(drawParts('a'));
});
it('gives different careers different parts', () => {
  expect(drawParts('a')).not.toEqual(drawParts('b'));
});
it('values every data part above zero', () => {
  for (const p of parts) expect(partValue(p)).toBeGreaterThan(0);
});
it('leaves no part beating another, for any seed', async () => {
  await fc.assert(
    fc.property(fc.integer(), (seed) => {
      const drawn = drawParts(seed);
      expect(drawn.some((a) => drawn.some((b) => a !== b && beats(a, b)))).toBe(false);
    }),
    { numRuns: 100 },
  );
});
it('keeps zeros at zero and stays within the spread and leaning', async () => {
  await fc.assert(
    fc.property(fc.integer(), (seed) => {
      drawParts(seed).forEach((p, i) => {
        const b = parts[i]!;
        expect(p.id).toBe(b.id);
        for (const k of [
          'psPct',
          'deltaKg',
          'deltaGrip',
          'deltaHandling',
          'deltaTraction',
          'tyreMm',
          'legalityCost',
        ] as const) {
          if (b[k] === 0) expect(p[k]).toBe(0);
          else expect(Math.abs(p[k] - b[k])).toBeLessThanOrEqual(Math.abs(b[k]) * 0.25 + 0.5);
        }
        expect(p.price).toBeGreaterThan(0);
      });
    }),
    { numRuns: 100 },
  );
});
it("keeps each maker's grades in order, for any seed", async () => {
  await fc.assert(
    fc.property(fc.integer(), (seed) => {
      const by = new Map(
        drawParts(seed).map((p) => [`${p.supplierId}:${p.category}:${p.grade}`, p]),
      );
      for (const p of by.values()) {
        if (p.grade !== 'street') continue;
        const race = by.get(`${p.supplierId}:${p.category}:race`)!;
        expect(partValue(race)).toBeGreaterThan(partValue(p));
        expect(race.price).toBeGreaterThan(p.price);
      }
    }),
    { numRuns: 50 },
  );
});
```

- [ ] **Step 2:** Run `pnpm exec vitest run tests/sim/partDraw.test.ts`. Expected: FAIL, the module does not exist.
- [ ] **Step 3:** Add the balance keys and write `src/sim/partDraw.ts` to the rules above.
- [ ] **Step 4:** Run the same command. Expected: 6 pass.
- [ ] **Step 5:** Commit: `feat: draw part figures from the career seed`.

### Task 2: Store the drawn parts and read them from the save

**Files:**

- Create: `src/db/parts.ts`
- Modify: `src/db/world.ts` (the `part` insert), `src/db/upgrades.ts` (`fittedParts`, `fitPart`, `offeredParts`), `src/db/entries.ts` (fitted parts), `src/db/repairs.ts` (`partServiceCost`)
- Test: `tests/db/careerparts.test.ts`

**Interfaces:**

- Consumes: `drawParts` from Task 1.
- Produces: `careerParts(db: Database): Map<string, PartData>` (stable id to the save's figures, `supplierId` being the maker's stable id).

- [ ] **Step 1: Write the failing tests** in `tests/db/careerparts.test.ts` (a career is set up as `tests/db/partmakers.test.ts` does):

```ts
it("stores a new career's own part figures", () => {
  // careerParts(db) equals drawParts(seed), by id
});
it('offers and charges the stored figures', () => {
  // after UPDATE part SET price = 12340, ps_pct = 0.5 for one offered part:
  // upgradeView shows that price (times the tier upkeep) and fitPart charges it
});
it('uses the stored figures for a fitted car', () => {
  // after UPDATE part SET delta_kg = -99 on a fitted part: refit lowers kerb weight by 99
});
it('keeps the data figures in a save that holds them', () => {
  // UPDATE the part table back to `parts` values: careerParts(db) equals parts
});
```

Each test body is written out in full with these assertions.

- [ ] **Step 2:** Run `pnpm exec vitest run tests/db/careerparts.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Write `careerParts`, insert `drawParts(world.seed)` in `persistWorld`, and replace every `part(...)` call in `src/db` with a lookup in `careerParts(db)`. `offeredParts` filters `careerParts(db).values()` in data order.
- [ ] **Step 4:** Run `pnpm test && pnpm typecheck`. Expected: all pass. A test that assumed data figures in a new career is updated to read `careerParts`, never loosened.
- [ ] **Step 5:** Run `grep -rn "part(" src/db src/ui src/state` and confirm no reader of data figures is left. Commit: `feat: keep each career's parts in its save`.

### Task 3: Documents, checks and pull request

**Files:**

- Modify: `docs/GAME_DESIGN_DOCUMENT.md` ("Randomised parts and cars": parts built, cars planned), `CHANGELOG.md`, `docs/DATA_FILES.md` (`upgrades.draw`)

- [ ] **Step 1:** Update the three documents. CHANGELOG line: "Every new career has its own part figures: a gain is paid for by a drawback or a higher price."
- [ ] **Step 2:** Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e && pnpm docs:lint && pnpm docs:style`. Expected: all pass (lint `src tests scripts e2e` and skip `.claude` worktrees if the whole-repository run trips over them).
- [ ] **Step 3:** Commit: `docs: record randomised parts`. One fresh review of the branch, fix, push, and open the pull request into `feature/0.4.x`.
