# M8 design: randomised parts and cars

Date: 2027-01-01. Status: approved by the owner on 2027-01-01. It expands "Randomised parts and cars" in the [Game Design Document](../../GAME_DESIGN_DOCUMENT.md), the last part of slice 1 of the [M8 plan](../../M8_PLAN.md).

## Intent

Every career has its own parts and its own cars, so a maker is worth knowing and nothing is simply the best.

## Goals

1. Each maker's parts draw their own figures at the start of a career, with every gain paid for.
2. Each car maker has a leaning, and each model year differs slightly.
3. A career started before this keeps its figures.

## Not in this work

- New parts, makers or cars.
- Computer garages fitting parts (they do not today).
- The nations and growth of slice 6.

## Constraints

- All randomness comes from named streams of the career seed, drawn in `src/sim`.
- Released migrations are not edited. The next one is 0069.
- The balance tests stay green without being loosened.
- Ranges and exchange rates are in `data/balance.json`.

## Approaches

- **A. Price the trade-offs (chosen by the owner).** Each figure has an exchange rate, the figures are drawn around the data, and the price follows the value drawn. A clearly better part costs more.
- **B. Draw freely, then reject.** Redraw any part that beats another in every figure. Simpler, but some parts stay much better value than others.

## Parts

- **Storage.** Each save already has a `part` table with every figure. A new career writes its drawn figures there, and the game reads parts from the table instead of `data/parts.json`. No migration is needed. An older save's table holds the data figures, so it does not change.
- **Draw.** One stream per part. Each figure the data gives a value is scaled within a spread around it. A maker also has a leaning (power, low weight, handling, road legality or price), drawn once from its own stream, which shifts all its parts that way.
- **Price.** The value of a part is the sum of its figures times their exchange rates, with added weight and legality cost counting against it. Its price is its data price scaled by drawn value over data value, so a premium maker keeps its premium.
- **No best part.** A last pass within each category and grade raises the price of any part that is at least as good as another in every figure, and better in one, for the same price or less. A property test holds this for any seed.

## Cars

- **Manufacturer leaning.** Power, kerb weight or price, applied to all that maker's models. It is drawn in world generation, so the starting field, the `car_model` table and the Equalizer's tyre limit all agree. The unique tier keeps its figures.
- **Model years.** A new table (migration 0069) holds power and kerb weight per model and year, drawn from a stream named for both the first time a car of that year is made. Two cars of the same model and year are alike. The migration also marks which careers draw figures, so older ones do not.
- **Limits.** The spread inside a price tier stays smaller than the gap between tiers.

## Figures to start with

| Figure                                     | Proposed                                                              |
| ------------------------------------------ | --------------------------------------------------------------------- |
| Spread of a part figure                    | 15% either way                                                        |
| Maker leaning, parts                       | 8% on the favoured figure                                             |
| Manufacturer leaning, cars                 | 3% power or price, 2% kerb weight                                     |
| Model year                                 | 2% either way                                                         |
| Exchange rates (what each figure is worth) | Worked out from the data's own prices; the owner can set them by hand |

## Testing

- The same seed gives the same figures.
- For any seed, no part beats another of its category and grade at the same price or less.
- An older save's parts and cars keep their figures.
- Price tiers stay ordered, and the existing balance tests pass.

## Delivery

Two pull requests into `feature/0.4.x`: parts first, then cars (with the migration).

## The owner's to check

The five figures above.
