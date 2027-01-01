# Territory flags and autonomy (M8, 0.4.0)

Status: approach approved by the project owner on 2027-01-02. The sorting of each territory into a table below is awaiting their check. Not built.

## Intent

The world should feel as detailed as the long-haul goal ("Dwarf Fortress level of detail"): small places with their own identity can appear in it. A territory that governs itself competes under its own flag, as it does in real life where sport allows. One that does not can win that during a career.

## Goals

- Self-governing territories can produce drivers, garage flags and fans from the first day.
- Territories without self-government can win autonomy during a career.
- Flags that only copy another nation's flag, and islands with no permanent population, are excluded by name.

## Non-goals

- Chagos. The sovereignty question is unresolved and concerns real displaced people. The British Indian Ocean Territory and Diego Garcia are excluded as military islands, and no Chagos event or flag is added.
- Saba (no flag in `flag-icons`).
- Territories the owner did not name: the Falkland Islands, Pitcairn, Western Sahara, the Holy See and the rest. Tristan da Cunha stays left out, as decided in the M8 plan.
- Giving towns and names to other flags that have none today.
- A later independence event for a territory that already has its own flag.

## Approaches

1. **By self-government (chosen).** Self-governing territories are flags from the first day. The others race under their owner's flag until they may win autonomy. Closest to real life, and the least event work.
2. **By size.** Small places are flags from the first day, larger ones may win independence. Puts places that already govern themselves, such as Greenland or Jersey, under another flag.
3. **All flags from the first day.** Cheap, but no autonomy stories.

The test for self-government: the territory has its own elected legislature that makes its own laws, beyond the powers of a local council.

## Self-governing: flags from the first day

No events. Each gets towns in `data/places.json` and a name list in `data/names.json`, so people can come from there. They get no entry in `nationalityWeights`, so their people appear through the wildcard draw, which treats every nation equally.

| Flag                     | Code | Owner | State today     |
| ------------------------ | ---- | ----- | --------------- |
| Greenland                | `GL` | `DK`  | New             |
| Åland                    | `AX` | `FI`  | New             |
| Jersey                   | `JE` | `GB`  | New             |
| Guernsey                 | `GG` | `GB`  | New             |
| Isle of Man              | `IM` | `GB`  | New             |
| Sint Maarten             | `SX` | `NL`  | New             |
| Aruba                    | `AW` | `NL`  | Flag, no people |
| Curaçao                  | `CW` | `NL`  | Flag, no people |
| French Polynesia         | `PF` | `FR`  | New             |
| New Caledonia            | `NC` | `FR`  | Flag, no people |
| Guam (borderline)        | `GU` | `US`  | Flag, no people |
| Northern Mariana Islands | `MP` | `US`  | New             |
| Cook Islands             | `CK` | `NZ`  | Flag, no people |
| Niue                     | `NU` | `NZ`  | New             |
| Tokelau (borderline)     | `TK` | `NZ`  | New             |
| Micronesia (sovereign)   | `FM` | none  | Flag, no people |

## Not self-governing: autonomy events

| Territory               | Code    | Owner | Chance | Population (approximate) |
| ----------------------- | ------- | ----- | ------ | ------------------------ |
| Martinique (borderline) | `MQ`    | `FR`  | 30%    | 360,000                  |
| Norfolk Island          | `NF`    | `AU`  | 30%    | 2,000                    |
| Bonaire                 | `bq-bo` | `NL`  | 20%    | 24,000                   |
| Sint Eustatius          | `bq-se` | `NL`  | 15%    | 3,000                    |
| Christmas Island        | `CX`    | `AU`  | 10%    | 1,700                    |
| Cocos (Keeling) Islands | `CC`    | `AU`  | 10%    | 600                      |

- The event gives the territory its own flag. It is told as autonomy in headlines, not as leaving the owner.
- Each event has its own named stream (`world:autonomy:<id>`), the window 2034 to 2070, and no gate.
- The 2036 expansion forces these events, as it does the other splits.
- Until then their people race under the owner's flag, with their hometown or headquarters in the territory. The territory's flag is not offered to anyone.
- This reverses an earlier decision: the M8 plan left out Bonaire and Sint Eustatius. Both are now included.

Chances and populations are tunable data. Check populations against a census source, and each territory's form of government against an official source, when building.

## Excluded flags

Add to `excluded` in `data/flags.json`. Mods cannot remove exclusions.

- **Copies of the owner's flag** (measured in `flag-icons` 7.10.0, no differing pixels at 160 by 120): `GF`, `GP`, `YT`, `RE`, `BL`, `MF`, `PM`, `WF`, `cp`, `BQ`, `HM`, `SH`, `BV`, `SJ`, `UM`.
- **No permanent population** (research or military only): `TF`, `GS`, `IO`, `dg`, `sh-ac`. `AQ`, `HM`, `BV`, `cp` and `UM` also fit this rule.

The rule to apply to a flag added later by `flag-icons`: exclude it if it copies another nation's flag, or if nobody lives there permanently.

## Rules the design document must change

Today a flag must be recognised by the FIA, the IOC or FIFA. Add a second route: a territory chosen by the project owner, listed in this document. Mods still need a recognising body.

## Things the build must handle

1. **Share of people.** This applies to the autonomy territories. A hometown is picked evenly from a country's towns (`src/sim/worldgen/index.ts`, `placeIn`), so adding towns to an owner would make a small territory far too common. A territory's share of its owner's people must follow its population, with a tunable floor so that it is still seen sometimes.
2. **Owner fans.** An autonomy territory takes a portion of its owner's fans by population. `AU`, `FR` and `NL` are already in `populations`.
3. **Codes that are not two capitals.** The garage flag picker (`src/ui/NewCareer.tsx`) and the fan totals only take codes matching two capital letters, which would miss `bq-se` and `bq-bo`.
4. **Hidden until autonomous.** A two-letter code in `names` is offered in the picker and to computer garages. Autonomy territories must not be, until their event has happened.
5. **Saves.** Places are stored in a save, so a new migration adds the new towns. People already in a career keep their hometowns and flags.
6. **Seeds.** New name lists and towns change the world a seed gives for new careers. Saved careers do not change.
7. **Towns.** Several places are too small for the GeoNames city files and need adding by hand in `tools/data`.

## Tests

- No world uses an excluded flag.
- The same seed gives the same autonomy years.
- An event moves only people from that territory.
- An autonomy territory's flag is not used before its event.
- Fan counts stay in proportion, and the balance tests stay green without being loosened.

## Delivery

One pull request into `feature/0.4.x`, built with or after the Portuguese islands, which use the same event mechanism. The same pull request updates the Game Design Document, the M8 plan, `docs/DATA_FILES.md`, `CREDITS.md` if a new data source is used, and `CHANGELOG.md`.

## Left to the builder

- Which towns, and how many, for each place.
- Name lists: borrow the owner's where there is no better source, and prefer a local one (for example Pacific names for Pacific islands).
- The floor for a territory's share of people.
- Whether the share rule uses its own named stream. Prefer one that leaves other draws unchanged.
- Long names for the new flags.
