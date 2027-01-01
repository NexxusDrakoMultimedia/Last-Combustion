# Territory flags and independence (M8, 0.4.0)

Status: approach approved by the project owner on 2027-01-02. Not built.

## Intent

The world should feel as detailed as the long-haul goal ("Dwarf Fortress level of detail"): small places with their own identity can appear in it, and the larger territories can become nations during a career, as the home nations, the Spanish regions and the Portuguese islands do.

## Goals

- Territories with their own flag can produce drivers, garage flags and fans.
- Larger territories can win independence during a career.
- Flags that only copy another nation's flag, and islands with no permanent population, are excluded by name.

## Non-goals

- Chagos. The sovereignty question is unresolved and concerns real displaced people. The British Indian Ocean Territory and Diego Garcia are excluded as military islands, and no Chagos event or flag is added.
- Saba (no flag in `flag-icons`).
- Territories the owner did not name: the Falkland Islands, Pitcairn, Western Sahara, the Holy See and the rest. Tristan da Cunha stays left out, as decided in the M8 plan.
- Giving towns and names to other flags that have none today.

## Approaches

1. **By size (chosen).** Small places are flags from the first day. Larger territories race under their owner's flag until they may win independence. Most believable, and the most data.
2. **All flags from the first day.** Cheap, but no independence stories.
3. **All can win independence.** No new place is separate at the start. A nation of a few hundred people breaking away is not believable.

## Flags from the first day

They have no independence event. Each gets towns in `data/places.json` and a name list in `data/names.json`, so people can come from there. They get no entry in `nationalityWeights`, so their people appear through the wildcard draw, which treats every nation equally.

| Flag                    | Code    | State today     |
| ----------------------- | ------- | --------------- |
| French Polynesia        | `PF`    | New             |
| New Caledonia           | `NC`    | Flag, no people |
| Aruba                   | `AW`    | Flag, no people |
| Curaçao                 | `CW`    | Flag, no people |
| Guam                    | `GU`    | Flag, no people |
| Micronesia              | `FM`    | Flag, no people |
| Cook Islands            | `CK`    | Flag, no people |
| Sint Eustatius          | `bq-se` | New             |
| Norfolk Island          | `NF`    | New             |
| Niue                    | `NU`    | New             |
| Christmas Island        | `CX`    | New             |
| Cocos (Keeling) Islands | `CC`    | New             |
| Tokelau                 | `TK`    | New             |

## Territories that can win independence

| Territory                | Code    | Owner | Chance | Population (approximate) |
| ------------------------ | ------- | ----- | ------ | ------------------------ |
| Greenland                | `GL`    | `DK`  | 60%    | 56,000                   |
| Martinique               | `MQ`    | `FR`  | 30%    | 360,000                  |
| Jersey                   | `JE`    | `GB`  | 30%    | 104,000                  |
| Isle of Man              | `IM`    | `GB`  | 30%    | 84,000                   |
| Guernsey                 | `GG`    | `GB`  | 25%    | 64,000                   |
| Northern Mariana Islands | `MP`    | `US`  | 15%    | 47,000                   |
| Sint Maarten             | `SX`    | `NL`  | 15%    | 42,000                   |
| Åland                    | `AX`    | `FI`  | 15%    | 30,000                   |
| Bonaire                  | `bq-bo` | `NL`  | 15%    | 24,000                   |

- Each event has its own named stream (`world:independence:<id>`), the window 2034 to 2070, and no gate.
- The 2036 expansion forces these splits, as it does the others.
- Until then their people race under the owner's flag, with their hometown or headquarters in the territory. The territory's flag is not offered to anyone.
- Reversing an earlier decision: the M8 plan left out Bonaire and Sint Eustatius. Both are now included.

Chances and populations are tunable data. Check populations against a census source when building.

## Excluded flags

Add to `excluded` in `data/flags.json`. Mods cannot remove exclusions.

- **Copies of the owner's flag** (measured in `flag-icons` 7.10.0, no differing pixels at 160 by 120): `GF`, `GP`, `YT`, `RE`, `BL`, `MF`, `PM`, `WF`, `cp`, `BQ`, `HM`, `SH`, `BV`, `SJ`, `UM`. This wins over "French and Dutch possessions are eligible": Réunion and Guadeloupe are out.
- **No permanent population** (research or military only): `TF`, `GS`, `IO`, `dg`, `sh-ac`, with `AQ`, `HM`, `BV`, `cp` and `UM` also covered by this rule.

The rule to apply to a flag added later by `flag-icons`: exclude it if it copies another nation's flag, or if nobody lives there permanently.

## Rules the design document must change

Today a flag must be recognised by the FIA, the IOC or FIFA. Add a second route: a territory chosen by the project owner, listed in this document. Mods still need a recognising body.

## Things the build must handle

1. **Share of people.** A hometown is picked evenly from a country's towns (`src/sim/worldgen/index.ts`, `placeIn`), so adding towns to an owner would make a small territory far too common. A territory's share of its owner's people must follow its population, with a tunable floor so that it is still seen sometimes.
2. **Owner fans.** A territory takes a portion of its owner's fans by population. `DK` and `FI` need entries in `populations`.
3. **United Kingdom.** `GB` adds up its home nations, and the Crown Dependencies are not part of it, so they take a portion instead. If the union has ended before a dependency's independence, its people are under `gb-eng`, and the event must still move them.
4. **Codes that are not two capitals.** The garage flag picker (`src/ui/NewCareer.tsx`) and the fan totals only take codes matching two capital letters, which would miss `bq-se` and `bq-bo`.
5. **Hidden until independent.** A two-letter code in `names` is offered in the picker and to computer garages. Territories must not be, until their event has happened.
6. **Saves.** Places are stored in a save, so a new migration adds the new towns. People already in a career keep their hometowns and flags.
7. **Seeds.** New name lists and towns change the world a seed gives for new careers. Saved careers do not change.
8. **Towns.** Several places are too small for the GeoNames city files and need adding by hand in `tools/data`.

## Tests

- No world uses an excluded flag.
- The same seed gives the same splits.
- An event moves only people from that territory, including when the United Kingdom has already ended.
- A territory's flag is not used before its event.
- Fan counts stay in proportion, and the balance tests stay green without being loosened.

## Delivery

One pull request into `feature/0.4.x`, built with or after the Portuguese islands, which use the same mechanism. The same pull request updates the Game Design Document, the M8 plan, `docs/DATA_FILES.md`, `CREDITS.md` if a new data source is used, and `CHANGELOG.md`.

## Left to the builder

- Which towns, and how many, for each place.
- Name lists: borrow the owner's where there is no better source, and prefer a local one (for example Pacific names for Pacific islands).
- The floor for a territory's share of people.
- Whether the share rule uses its own named stream. Prefer one that leaves other draws unchanged.
- Long names for the new nations.
