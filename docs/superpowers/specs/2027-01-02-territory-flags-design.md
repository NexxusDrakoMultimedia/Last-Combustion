# Territory flags, autonomy and independence (M8, 0.4.0)

Status: approved by the project owner on 2027-01-02. The chances and the sorting of each territory are tunable. Not built.

## Intent

The world should feel as detailed as the long-haul goal ("Dwarf Fortress level of detail"): small places with their own identity can appear in it, and their standing can change during a career. Politically sensitive places are not left out for being sensitive.

## Goals

- Every territory with its own flag and a permanent population has an event: independence if it governs itself, autonomy if it does not.
- Self-governing territories compete under their own flag from the first day.
- A garage can move to the new flag when its place does.
- Flags that only copy another nation's flag, and islands with no permanent population, are excluded by name.

## Non-goals

- Chagos. It has no flag in `flag-icons`. The British Indian Ocean Territory and Diego Garcia are excluded as military islands.
- Saba (no flag in `flag-icons`).
- Sovereign states. Micronesia gets towns and names here but no event.
- The home nations, the Spanish regions and the Portuguese islands, which already have their own rules.
- Giving towns and names to other sovereign flags that have none today.

## Approaches

1. **By self-government (chosen).** Self-governing territories are flags from the first day and may become independent. The others race under their owner's flag until they may win autonomy. Closest to real life.
2. **By size.** Small places are flags from the first day, larger ones may win independence. Puts places that already govern themselves, such as Greenland or Jersey, under another flag.
3. **All flags from the first day.** Cheap, but no autonomy stories.

The test for self-government: the territory has its own elected legislature that makes its own laws, beyond the powers of a local council.

## Self-governing: own flag from the first day, independence event

Each gets towns in `data/places.json` and a name list in `data/names.json`, so people can come from there. They get no entry in `nationalityWeights`, so their people appear through the wildcard draw, which treats every nation equally. An independence event changes the long name and ends the tie to the owner; the flag stays the same.

| Flag                     | Code    | Owner | Chance | State today |
| ------------------------ | ------- | ----- | ------ | ----------- |
| Greenland                | `GL`    | `DK`  | 60%    | New         |
| Åland                    | `AX`    | `FI`  | 15%    | New         |
| Faroe Islands            | `FO`    | `DK`  | 30%    | Flag        |
| Jersey                   | `JE`    | `GB`  | 30%    | New         |
| Guernsey                 | `GG`    | `GB`  | 25%    | New         |
| Isle of Man              | `IM`    | `GB`  | 30%    | New         |
| Gibraltar                | `GI`    | `GB`  | 15%    | Flag        |
| Anguilla                 | `AI`    | `GB`  | 15%    | Flag        |
| Bermuda                  | `BM`    | `GB`  | 30%    | Flag        |
| British Virgin Islands   | `VG`    | `GB`  | 15%    | Flag        |
| Cayman Islands           | `KY`    | `GB`  | 30%    | Flag        |
| Montserrat               | `MS`    | `GB`  | 5%     | Flag        |
| Turks and Caicos Islands | `TC`    | `GB`  | 15%    | Flag        |
| Falkland Islands         | `FK`    | `GB`  | 5%     | New         |
| Saint Helena             | `sh-hl` | `GB`  | 5%     | New         |
| Sint Maarten             | `SX`    | `NL`  | 15%    | New         |
| Aruba                    | `AW`    | `NL`  | 30%    | Flag        |
| Curaçao                  | `CW`    | `NL`  | 30%    | Flag        |
| French Polynesia         | `PF`    | `FR`  | 30%    | New         |
| New Caledonia            | `NC`    | `FR`  | 30%    | Flag        |
| Puerto Rico              | `PR`    | `US`  | 30%    | Flag        |
| US Virgin Islands        | `VI`    | `US`  | 30%    | Flag        |
| Guam                     | `GU`    | `US`  | 30%    | Flag        |
| American Samoa           | `AS`    | `US`  | 15%    | Flag        |
| Northern Mariana Islands | `MP`    | `US`  | 15%    | New         |
| Cook Islands             | `CK`    | `NZ`  | 15%    | Flag        |
| Niue                     | `NU`    | `NZ`  | 5%     | New         |
| Tokelau                  | `TK`    | `NZ`  | 5%     | New         |
| Hong Kong                | `HK`    | `CN`  | 30%    | Flag        |
| Macau                    | `MO`    | `CN`  | 30%    | Flag        |
| Kurdistan                | `iq-kr` | `IQ`  | 30%    | New         |
| Western Sahara           | `EH`    | none  | 30%    | New         |

Western Sahara has no owner here, because which state owns it is disputed.

## Not self-governing: autonomy event

| Territory               | Code    | Owner | Chance |
| ----------------------- | ------- | ----- | ------ |
| Martinique              | `MQ`    | `FR`  | 30%    |
| Norfolk Island          | `NF`    | `AU`  | 30%    |
| Bonaire                 | `bq-bo` | `NL`  | 20%    |
| Sint Eustatius          | `bq-se` | `NL`  | 15%    |
| Christmas Island        | `CX`    | `AU`  | 10%    |
| Cocos (Keeling) Islands | `CC`    | `AU`  | 10%    |
| Pitcairn                | `PN`    | `GB`  | 5%     |
| Tristan da Cunha        | `sh-ta` | `GB`  | 5%     |

Until the event their people race under the owner's flag, with their hometown or headquarters in the territory, and the territory's flag is not offered to anyone. The event gives the territory its own flag.

## Events

- Each has its own named stream (`world:autonomy:<id>` or `world:independence:<id>`), the window 2034 to 2070, and no gate.
- Each is a separate chance roll, so a career sees some of them and not others. A normal career never forces them.

## Garages and drivers

- Drivers move by hometown and computer garages by headquarters, as `src/db/worldchanges.ts` does today.
- The player is asked at each change that splits from the flag their garage flies, including the UK, Spanish and Portuguese splits: take the new flag, or keep the old one. The calendar pauses for the answer. If the old flag stops being used, the player chooses among its successors.
- An independence event that leaves the flag unchanged asks nothing.

## Excluded flags

Add to `excluded` in `data/flags.json`. Mods cannot remove exclusions.

- **Copies of the owner's flag** (measured in `flag-icons` 7.10.0, no differing pixels at 160 by 120): `GF`, `GP`, `YT`, `RE`, `BL`, `MF`, `PM`, `WF`, `cp`, `BQ`, `HM`, `SH`, `BV`, `SJ`, `UM`.
- **No permanent population** (research or military only): `TF`, `GS`, `IO`, `dg`, `sh-ac`. `AQ`, `HM`, `BV`, `cp` and `UM` also fit this rule.

The rule to apply to a flag added later by `flag-icons`: exclude it if it copies another nation's flag, or if nobody lives there permanently.

## Earlier decisions this reverses

The M8 plan left out Bonaire, Sint Eustatius, Tristan da Cunha, Saint Helena and Kurdistan. All are now included.

## Rules the design document must change

Today a flag must be recognised by the FIA, the IOC or FIFA. Add a second route: a territory chosen by the project owner, listed in this document. Mods still need a recognising body.

## Things the build must handle

1. **Share of people.** For the autonomy territories: a hometown is picked evenly from a country's towns (`src/sim/worldgen/index.ts`, `placeIn`), so adding towns to an owner would make a small territory far too common. A territory's share of its owner's people must follow its population, with a tunable floor so that it is still seen sometimes.
2. **Owner fans.** An autonomy territory takes a portion of its owner's fans by population. `GB` adds up its home nations, so `PN` and `sh-ta` take a portion instead.
3. **United Kingdom ended first.** People from `PN` or `sh-ta` are then under `gb-eng`, and their event must still move them.
4. **Codes that are not two capitals.** The garage flag picker (`src/ui/NewCareer.tsx`) and the fan totals only take codes matching two capital letters, which would miss `bq-se`, `bq-bo`, `sh-hl`, `sh-ta` and `iq-kr`.
5. **Hidden until autonomous.** A two-letter code in `names` is offered in the picker and to computer garages. Autonomy territories must not be, until their event has happened.
6. **The player's headquarters.** It is set to the first town of the chosen country (`src/db/player.ts`), so it cannot decide whether the player moves. Asking the player replaces it.
7. **Saves.** Places are stored in a save, so a new migration adds the new towns. People already in a career keep their hometowns and flags.
8. **Seeds.** New name lists and towns change the world a seed gives for new careers. Saved careers do not change.
9. **Towns.** Several places are too small for the GeoNames city files and need adding by hand in `tools/data`.

## Tests

- No world uses an excluded flag.
- The same seed gives the same event years.
- An event moves only people and computer garages from that territory.
- The player's garage moves only if the player chooses to.
- An autonomy territory's flag is not used before its event.
- Fan counts stay in proportion, and the balance tests stay green without being loosened.

## Delivery

One pull request into `feature/0.4.x`, built with or after the Portuguese islands, which use the same event mechanism. The same pull request updates the Game Design Document, the M8 plan, `docs/DATA_FILES.md`, `CREDITS.md` if a new data source is used, and `CHANGELOG.md`.

## Left to the builder

- Which towns, and how many, for each place.
- Name lists: borrow the owner's where there is no better source, and prefer a local one.
- The floor for a territory's share of people.
- Whether the share rule uses its own named stream. Prefer one that leaves other draws unchanged.
- Long names before and after each event.
