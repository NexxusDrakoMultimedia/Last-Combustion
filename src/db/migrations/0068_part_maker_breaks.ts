// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia

import type { Migration } from '../migrate';

/**
 * Schema version 68: part makers and manufacturers can take breaks too. SQLite cannot change a CHECK,
 * so the table is rebuilt with its rows. `part_offer` keeps the makers drawn for a garage, so the
 * year's offer does not move when its prestige or relationships do.
 */
export const migration0068: Migration = {
  version: 68,
  name: 'part_maker_breaks',
  sql: `
    CREATE TABLE company_break_new (
      kind        TEXT NOT NULL CHECK (kind IN ('sponsor', 'utility', 'part_maker', 'manufacturer')),
      company_id  INTEGER NOT NULL,
      from_year   INTEGER NOT NULL,
      to_year     INTEGER NOT NULL CHECK (to_year >= from_year),
      PRIMARY KEY (kind, company_id, from_year)
    );
    INSERT INTO company_break_new SELECT kind, company_id, from_year, to_year FROM company_break;
    DROP TABLE company_break;
    ALTER TABLE company_break_new RENAME TO company_break;
    CREATE TABLE part_offer (
      garage_id   INTEGER NOT NULL REFERENCES garage(id),
      category    TEXT NOT NULL,
      year        INTEGER NOT NULL,
      supplier_id INTEGER NOT NULL REFERENCES part_supplier(id),
      PRIMARY KEY (garage_id, category, year, supplier_id)
    );
  `,
};
