# M8 slice 1 design: the car industry and the job market

Date: 2027-01-01. Status: approved by the owner on 2027-01-01, including the defaults under "The owner's to check". This expands "Slice 1 in detail" in the [M8 plan](../../M8_PLAN.md).

## Intent

The companies and people around a garage should differ from one career to the next, and move in and out of the series without ever leaving for good.

## Goals

1. The player can be offered executives from the job market.
2. Every part category has three to five makers, and a garage is offered three of them.
3. Every car maker and model gets a name from the career seed that sounds like the maker's home country.
4. Makers of cars and parts take breaks of one to three years and come back.

## Not in this slice

- Computer garages fitting parts (they do not today).
- The mod loader (slice 4). Data file schemas only gain keys.
- Replacing the real model names in the released 0.3.x data. That is a separate patch.
- Any change to stable ids, or to the names in a save that already exists.

## Constraints

- A save from 0.3.x loads. Released migrations are not edited.
- All randomness comes from named streams in `src/sim`.
- No real brands, models or surnames in any word list.
- Numbers are in `data/`, player text in `locales/en.json`, and new actions are reported through `track()` with counts and categories only.

## Approaches

| Decision                      | Chosen                                                   | Also considered                                                                                                                       |
| ----------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| How far names match a country | Word lists per country for makers and for models (owner) | Makers only: half the writing, but an Italian maker could sell a model that does not sound Italian                                    |
| Delivery                      | Three pull requests, smallest first, then one beta       | One pull request (hard to review). Names first, as the plan lists them (the largest change would be the first test of the new branch) |

## Pull requests

All target `feature/0.4.x`. One beta, `0.4.0-beta1`, follows the third. Each updates the Game Design Document and adds a line under `[Unreleased]`.

### 1. Executives on the job market

Today `executiveCandidates` (`src/db/executives.ts`) makes three newcomers for each role. `marketExecutives` already lists the people who are out of work, but only computer garages hire them.

- The player keeps the three newcomers and also sees up to three people from the job market for the role, in their own list.
- The three are drawn without repeats from the stream `exec-market:<garage>:<role>:<year>`. A positive relationship raises the weight. They are listed by name.
- Their skill and asking salary are readings, as for newcomers.
- Hiring uses the same negotiation. The person keeps their id, so their relationship with the garage counts.
- If the talks fail or are abandoned, the person goes back on the market with their earlier `left_on`, `left_reason` and garage. The two-season limit does not restart, and the row is never deleted (newcomer rows still are).
- Someone who has walked away will not talk to that garage again that year.

### 2. Part makers

- `data/parts.json` gains makers until each of the ten categories has three to five. Each maker sells its own street, sport and race part in each category it serves.
- Makers gain `tier` and `minPrestige`, as sponsors have. Each category keeps at least three makers open to a garage of any prestige.
- A new part is a trade-off against the existing part of its category and grade: none is better in every number for the same price or less.
- A garage is offered three makers for each category with `drawOffers` (`src/sim/companies.ts`), seeded by career, garage, category and year. A maker the garage has a deal with, or whose part is fitted to one of its cars in that category, is always listed.
- Existing part and maker stable ids stay, so every fitted part keeps its maker. No data migration is needed for `car_part`.
- Saves from before get the new makers and parts on load, in the way `ensureSponsors` adds sponsors.
- A new migration rebuilds `company_break` so its `kind` also accepts `part_maker` and `manufacturer`, keeping its rows.
- A part maker does not take a break while the player has a deal with it or owns shares in it, or when fewer than three makers would be left in one of its categories.

### 3. Maker and model names, and manufacturer breaks

- `data/names/cars.json` gains, for each home country in `data/manufacturers.json` (AU, DE, FR, GB, IT, JP, KR, SE, US), word lists and patterns for maker names and for model names. The words are invented, not surnames.
- At the start of a career each maker is named from the stream `names:manufacturer:<stableId>` and each model from `names:model:<stableId>`, and stored in `manufacturer.name` and `car_model.name`. A model's name is its maker's name followed by its own.
- Names are unique within a career and checked against `denyNames`.
- Models of the `unique` tier keep the name in the data files, and so does their maker.
- Successors and derivatives are built from the root name, as now.
- Saves from before keep their names.
- Any rule keyed to a particular model stays keyed to its stable id, not its name.
- Any other player text or data that names a maker or model must take the name from the save.
- A manufacturer on a break sells no new cars and refreshes nothing until it returns. Its cars stay on the road, in entries and on the used market.
- A manufacturer does not take a break while the player has a deal with it or owns shares in it, or when no starter-tier model would be left on sale.

## Tests

- The same seed gives the same names and the same offers (property tests).
- Every country list is big enough to name all its makers and models, for any seed.
- No maker is gone for good, and the minimum makers and models above always hold.
- A failed or abandoned negotiation leaves a market executive exactly as before.
- A 0.3.x save loads, keeps its names and fitted parts, and gains the new makers.
- The existing balance tests stay green.

## Left to the builder

The words, the new makers' names and part numbers, the screen layout within the existing panels, and telemetry event names.

## The owner's to check

These are defaults taken here, not yet decided by the owner: the separate job market list, the break guards, three open makers per category, and `unique` models keeping their names.
