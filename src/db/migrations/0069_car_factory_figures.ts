// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia

import type { Migration } from '../migrate';

/**
 * Schema version 69: a car keeps its own factory power and weight, which differ a little by model
 * year. Empty means the model's figures. `spec_draw` is 1 for a career that draws them, so a career
 * from before keeps its figures, in the cars it buys later too.
 */
export const migration0069: Migration = {
  version: 69,
  name: 'car_factory_figures',
  sql: `
    ALTER TABLE car ADD COLUMN stock_ps INTEGER CHECK (stock_ps IS NULL OR stock_ps > 0);
    ALTER TABLE car ADD COLUMN stock_kerb_kg INTEGER CHECK (stock_kerb_kg IS NULL OR stock_kerb_kg > 0);
    ALTER TABLE career ADD COLUMN spec_draw INTEGER NOT NULL DEFAULT 0 CHECK (spec_draw IN (0, 1));
  `,
};
