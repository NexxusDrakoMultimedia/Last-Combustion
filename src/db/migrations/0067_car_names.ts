// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia

import type { Migration } from '../migrate';

/**
 * The models renamed by schema version 67: the row's number, its maker and its new name. Rows are
 * found by number, which every release before this one gave in the same order, so the names being
 * dropped do not have to be written here.
 */
export const CAR_RENAMES: readonly (readonly [id: number, maker: string, name: string])[] = [
  [1, 'cavallo', 'Cavallo Saetta'],
  [2, 'cavallo', 'Cavallo Libeccio'],
  [3, 'cavallo', 'Cavallo Burrasca'],
  [4, 'tauro', 'Tauro Macigno'],
  [5, 'tauro', 'Tauro Scheggia'],
  [6, 'tauro', 'Tauro Valanga'],
  [7, 'vento', 'Vento Refolo'],
  [8, 'vento', 'Vento Raffica'],
  [9, 'vento', 'Vento Vortice'],
  [10, 'halberd', 'Halberd Pike'],
  [11, 'halberd', 'Halberd Glaive'],
  [12, 'halberd', 'Halberd Partisan'],
  [13, 'ashford', 'Ashford Peverel'],
  [14, 'ashford', 'Ashford Harcourt'],
  [18, 'kessler', 'Kessler Falz'],
  [19, 'stern', 'Stern Donner'],
  [20, 'stern', 'Stern Orkan'],
  [21, 'stern', 'Stern Hagel'],
  [22, 'rhein', 'Rhein Strom'],
  [23, 'rhein', 'Rhein Vierkant'],
  [24, 'rhein', 'Rhein Kiesel'],
  [25, 'montclair', 'Montclair Aube'],
  [26, 'montclair', 'Montclair Tonnerre'],
  [27, 'montclair', 'Montclair Apogee'],
  [28, 'vesper', 'Vesper Skymning'],
  [29, 'vesper', 'Vesper Blixt'],
  [30, 'vesper', 'Vesper Isvind'],
  [31, 'dunmore', 'Dunmore Thunderhead'],
  [32, 'dunmore', 'Dunmore Thunderclap'],
  [33, 'dunmore', 'Dunmore Aurochs V8'],
  [35, 'marlowe', 'Marlowe Riptide'],
  [36, 'marlowe', 'Marlowe Lowtide'],
  [37, 'homura', 'Homura Hibana 1.8'],
  [38, 'homura', 'Homura Shinku R-7'],
  [39, 'homura', 'Homura Kagaribi'],
  [40, 'tsurugi', 'Tsurugi Hagane'],
  [41, 'tsurugi', 'Tsurugi Kissaki'],
  [42, 'tsurugi', 'Tsurugi Kodachi'],
  [43, 'raijin', 'Raijin Narukami'],
  [44, 'raijin', 'Raijin Hekireki'],
  [45, 'raijin', 'Raijin Raiun'],
  [46, 'mitaka', 'Mitaka Tsubute'],
  [47, 'mitaka', 'Mitaka Tobiuo'],
  [49, 'hanabi', 'Hanabi Senrin'],
  [50, 'hanabi', 'Hanabi Botan'],
  [51, 'hanabi', 'Hanabi Yanagi'],
  [52, 'kestrel', 'Kestrel Fledgling 1.6'],
  [54, 'kestrel', 'Kestrel Windhover'],
  [55, 'corvina', 'Corvina Lisca'],
  [56, 'corvina', 'Corvina Ricciola'],
  [57, 'corvina', 'Corvina Spigola'],
  [58, 'brandt', 'Brandt Funke'],
  [59, 'brandt', 'Brandt Glut'],
  [60, 'brandt', 'Brandt Amboss'],
  [61, 'cavallo', 'Cavallo Capostipite'],
  [62, 'pennine', 'Pennine Tyke'],
  [63, 'pennine', 'Pennine Nipper'],
  [64, 'pennine', 'Pennine Scallywag'],
  [65, 'aurelian', 'Aurelian Pulce'],
  [66, 'aurelian', 'Aurelian Calabrone 1.4T'],
  [67, 'aurelian', 'Aurelian Cicala'],
  [68, 'ardent', 'Ardent Braise Turbo'],
  [69, 'ardent', 'Ardent Luciole'],
  [70, 'ardent', 'Ardent Etincelle'],
  [71, 'mizuho', 'Mizuho Toge'],
  [72, 'mizuho', 'Mizuho Inaho'],
  [73, 'mizuho', 'Mizuho Daichi'],
  [74, 'suzuri', 'Suzuri Mame'],
  [75, 'suzuri', 'Suzuri Kobachi'],
  [76, 'suzuri', 'Suzuri Tsubu'],
  [77, 'redback', 'Redback Jarrah'],
  [78, 'redback', 'Redback Ironbark Sedan'],
  [79, 'redback', 'Redback Ironbark Ute'],
  [80, 'redback', 'Redback Funnelweb'],
  [81, 'wattle', 'Wattle Waratah'],
  [82, 'wattle', 'Wattle Grevillea Turbo'],
  [83, 'wattle', 'Wattle Mulga Ute'],
  [84, 'wattle', 'Wattle Boronia'],
  [85, 'bunyip', 'Bunyip Currawong'],
  [86, 'bunyip', 'Bunyip Yowie'],
  [87, 'bunyip', 'Bunyip Bellbird'],
  [88, 'banksia', 'Banksia Skink'],
  [89, 'banksia', 'Banksia Quoll'],
  [90, 'banksia', 'Banksia Gecko'],
  [91, 'haeju', 'Haeju Baram'],
  [92, 'haeju', 'Haeju Pado'],
  [93, 'haeju', 'Haeju Beongae 3.8'],
  [94, 'skald', 'Skald Kvad'],
  [95, 'skald', 'Skald Drapa Turbo'],
  [96, 'skald', 'Skald Kenning'],
];

const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const values = CAR_RENAMES.map(
  ([id, maker, name]) => `(${id}, '${maker}', '${name}', '${slug(name)}')`,
).join(',\n');

/**
 * Schema version 67: car models get new names and ids. A data change only: older saves keep their
 * own copy of each name, in the model and in the ledger line of a car bought or sold.
 */
export const migration0067: Migration = {
  version: 67,
  name: 'car_names',
  sql: `
    CREATE TEMP TABLE car_rename (id INTEGER PRIMARY KEY, maker TEXT, name TEXT, stable_id TEXT);
    INSERT INTO car_rename VALUES
    ${values};
    DELETE FROM car_rename WHERE NOT EXISTS (
      SELECT 1 FROM car_model m
       WHERE m.id = car_rename.id AND m.stable_id LIKE car_rename.maker || '-%'
    );
    UPDATE ledger SET note = (
      SELECT r.name || substr(ledger.note, length(m.name) + 1)
        FROM car_rename r JOIN car_model m ON m.id = r.id
       WHERE substr(ledger.note, 1, length(m.name) + 1) = m.name || ' '
    )
    WHERE category IN ('car_purchase', 'car_sale') AND EXISTS (
      SELECT 1 FROM car_rename r JOIN car_model m ON m.id = r.id
       WHERE substr(ledger.note, 1, length(m.name) + 1) = m.name || ' '
    );
    UPDATE car_model SET (name, stable_id) = (
      SELECT name, stable_id FROM car_rename r WHERE r.id = car_model.id
    )
    WHERE id IN (SELECT id FROM car_rename);
    DROP TABLE car_rename;
  `,
};
