// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { PartCategory, PartData, PartGrade } from '../sim/upgrades';
import { all } from './entries';
import type { Database } from './sql';

/** The columns of a part as the save holds it, for a query joining `part p` to `part_supplier ps`. */
export const PART_COLUMNS =
  'p.stable_id AS part_id, ps.stable_id AS maker_id, p.category, p.grade, p.name AS part_name, p.price, p.ps_pct, p.delta_kg, p.delta_grip, p.delta_handling, p.delta_traction, p.tyre_mm, p.legality_cost';

/** A row selected with `PART_COLUMNS` as a part. */
export function partFromRow(r: Record<string, unknown>): PartData {
  return {
    id: r.part_id as string,
    supplierId: r.maker_id as string,
    category: r.category as PartCategory,
    grade: r.grade as PartGrade,
    name: r.part_name as string,
    price: r.price as number,
    psPct: r.ps_pct as number,
    deltaKg: r.delta_kg as number,
    deltaGrip: r.delta_grip as number,
    deltaHandling: r.delta_handling as number,
    deltaTraction: r.delta_traction as number,
    tyreMm: r.tyre_mm as number,
    legalityCost: r.legality_cost as number,
  };
}

/** Every part of a save by stable id, with the figures this career drew. */
export function careerParts(db: Database): Map<string, PartData> {
  return new Map(
    all(
      db,
      `SELECT ${PART_COLUMNS} FROM part p JOIN part_supplier ps ON ps.id = p.supplier_id ORDER BY p.id`,
    ).map((r) => {
      const p = partFromRow(r);
      return [p.id, p];
    }),
  );
}
