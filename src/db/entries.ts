// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { Database } from 'sql.js';
import { applyGear, gearItem, type GearItem } from '../sim/gear';
import type { CarSpec } from '../sim/prelim/ratings';
import { partEffects, type PartData } from '../sim/upgrades';
import { PART_COLUMNS, partFromRow } from './parts';
import type { Driver, Identity, Layout, RoadType, Tier } from '../sim/worldgen/types';

export type Row = Record<string, string | number | null>;

/** Runs a query and returns every row as an object. */
export function all(db: Database, sql: string, params: (string | number)[] = []): Row[] {
  const statement = db.prepare(sql);
  try {
    statement.bind(params);
    const rows: Row[] = [];
    while (statement.step()) rows.push(statement.getAsObject() as Row);
    return rows;
  } finally {
    statement.free();
  }
}

export interface LoadedEntry {
  entryId: number;
  carId: number;
  garageId: number;
  raceNumber: number;
  /** The driver with gear applied: what the simulation uses. */
  driver: Driver;
  car: CarSpec;
  tier: Tier;
  roadKm: number;
  raceKm: number;
  /** Chassis wear taken off by restorations, and how many full restorations the chassis has had. */
  wearOffset: number;
  restorations: number;
}

/** What a car's wear is worked out from now (road and race kilometres, restorations), as the database holds it. */
export function currentCarFigures(
  db: Database,
  carId: number,
): { roadKm: number; raceKm: number; wearOffset: number; restorations: number } {
  const row = all(db, 'SELECT road_km, race_km, wear_offset, restorations FROM car WHERE id = ?', [
    carId,
  ])[0];
  if (!row) throw new Error(`There is no car ${carId}.`);
  return {
    roadKm: row.road_km as number,
    raceKm: row.race_km as number,
    wearOffset: row.wear_offset as number,
    restorations: row.restorations as number,
  };
}

/** Loads every main-series entry of a season with its driver (gear applied) and car. */
export function loadEntries(db: Database, seasonId: number): LoadedEntry[] {
  const affinities = new Map<number, Record<RoadType, number>>();
  for (const a of all(db, 'SELECT driver_id, road_type, rating FROM driver_road_affinity')) {
    const entry = affinities.get(a.driver_id as number) ?? ({} as Record<RoadType, number>);
    entry[a.road_type as RoadType] = a.rating as number;
    affinities.set(a.driver_id as number, entry);
  }
  const gear = new Map<number, GearItem[]>();
  const gearWear = new Map<number, number[]>();
  for (const g of all(
    db,
    'SELECT dg.driver_id, dg.wear, i.stable_id FROM driver_gear dg JOIN gear_item i ON i.id = dg.item_id',
  )) {
    const list = gear.get(g.driver_id as number) ?? [];
    list.push(gearItem(g.stable_id as string));
    gear.set(g.driver_id as number, list);
    gearWear.set(g.driver_id as number, [
      ...(gearWear.get(g.driver_id as number) ?? []),
      g.wear as number,
    ]);
  }
  const fitted = new Map<number, PartData[]>();
  const wearsOf = new Map<number, number[]>();
  const partWear = new Map<number, number>();
  for (const f of all(
    db,
    `SELECT cp.car_id, cp.wear, ${PART_COLUMNS} FROM car_part cp JOIN part p ON p.id = cp.part_id JOIN part_supplier ps ON ps.id = p.supplier_id ORDER BY cp.id`,
  )) {
    const list = fitted.get(f.car_id as number) ?? [];
    list.push(partFromRow(f));
    fitted.set(f.car_id as number, list);
    wearsOf.set(f.car_id as number, [...(wearsOf.get(f.car_id as number) ?? []), f.wear as number]);
    partWear.set(
      f.car_id as number,
      Math.max(partWear.get(f.car_id as number) ?? 0, f.wear as number),
    );
  }
  const rows = all(
    db,
    `SELECT e.id AS entry_id, e.car_id, e.garage_id, e.race_number, e.driver_id,
            d.name, d.gender, d.identity, d.easter_egg, d.birth_date, d.nationality, d.flag, d.hometown_place_id, d.residence_place_id,
            d.pace, d.consistency, d.racecraft, d.tyre_management, d.composure, d.wet_skill, d.potential,
            d.home_road_type, d.fans, d.fame, d.reputation, d.gold_border_year, d.nickname,
            c.kerb_kg_current, c.tyre_width_mm, c.wear, c.wear_offset, c.restorations, c.road_km, c.race_km,
            COALESCE(c.stock_ps, m.base_ps) AS base_ps, m.layout, m.tier
       FROM entry e
       JOIN driver d ON d.id = e.driver_id
       JOIN car c ON c.id = e.car_id
       JOIN car_model m ON m.id = c.car_model_id
      WHERE e.season_id = ? AND e.series = 'main'`,
    [seasonId],
  );
  return rows.map((r) => {
    const raw: Driver = {
      id: r.driver_id as number,
      name: r.name as string,
      gender: r.gender as 'male' | 'female',
      identity: r.identity as Identity,
      easterEgg: r.easter_egg === 1,
      birthDate: r.birth_date as string,
      nationality: r.nationality as string,
      flag: r.flag as string,
      hometownPlaceId: String(r.hometown_place_id),
      residencePlaceId: String(r.residence_place_id),
      pace: r.pace as number,
      consistency: r.consistency as number,
      racecraft: r.racecraft as number,
      tyreManagement: r.tyre_management as number,
      composure: r.composure as number,
      wetSkill: r.wet_skill as number,
      potential: r.potential as number,
      affinities: affinities.get(r.driver_id as number) as Record<RoadType, number>,
      homeRoadType: r.home_road_type as RoadType,
      fans: r.fans as number,
      fame: r.fame as number,
      reputation: r.reputation as number,
      goldBorderYear: r.gold_border_year as number | null,
      nickname: (r.nickname as string | null) ?? null,
    };
    return {
      entryId: r.entry_id as number,
      carId: r.car_id as number,
      garageId: r.garage_id as number,
      raceNumber: r.race_number as number,
      driver: applyGear(
        raw,
        gear.get(r.driver_id as number) ?? [],
        gearWear.get(r.driver_id as number) ?? [],
      ),
      car: {
        ...(() => {
          const effects = partEffects(
            fitted.get(r.car_id as number) ?? [],
            wearsOf.get(r.car_id as number) ?? [],
          );
          return {
            ps: Math.round((r.base_ps as number) * (1 + effects.psPct)),
            bonus: effects.bonus,
            partWear: partWear.get(r.car_id as number) ?? 0,
          };
        })(),
        kerbKg: r.kerb_kg_current as number,
        tyreWidthMm: r.tyre_width_mm as number,
        layout: r.layout as Layout,
        wear: r.wear as number,
      },
      tier: r.tier as Tier,
      roadKm: r.road_km as number,
      raceKm: r.race_km as number,
      wearOffset: r.wear_offset as number,
      restorations: r.restorations as number,
    };
  });
}
