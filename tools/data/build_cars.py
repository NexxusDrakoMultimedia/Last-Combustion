#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
# SPDX-FileCopyrightText: Nexxus Drako Multimedia
"""Builds data/manufacturers.json and data/car_models.json from the tables in the GDD.

Everything is fictional: the tables carry no real-world counterparts, and neither does anything else
(see the GDD, "Fictional manufacturers and cars").
Each manufacturer must have 2 to 5 models.
Usage: python3 tools/data/build_cars.py
"""
import json, re

GDD = open('docs/GAME_DESIGN_DOCUMENT.md', encoding='utf-8').read()
TIER_MULT = {'Starter': 0.8, 'Mid': 1.0, 'Premium': 1.8, 'Elite': 3.5, 'Hyper': 8.0}
COUNTRY = {'Italy': 'IT', 'UK': 'GB', 'Germany': 'DE', 'France': 'FR', 'Sweden': 'SE',
           'USA': 'US', 'Japan': 'JP', 'Australia': 'AU', 'South Korea': 'KR'}
TYPE = {'Hypercar': 'hypercar', 'Supercar': 'supercar', 'Sports': 'sports', 'JDM': 'jdm',
        'Domestic': 'domestic', 'Other': 'other'}
# Drivetrain layout per model: FR front-engine rear-drive, MR mid-engine, RR rear-engine, AWD, FF.
LAYOUT = {
    'Cavallo Saetta': 'MR', 'Cavallo Libeccio': 'MR', 'Cavallo Burrasca': 'MR',
    'Tauro Macigno': 'MR', 'Tauro Scheggia': 'AWD', 'Tauro Valanga': 'AWD',
    'Vento Refolo': 'MR', 'Vento Raffica': 'MR', 'Vento Vortice': 'MR',
    'Halberd Pike': 'MR', 'Halberd Glaive': 'MR', 'Halberd Partisan': 'MR',
    'Ashford Peverel': 'FR', 'Ashford Harcourt': 'FR', 'Ashford Lance': 'MR',
    'Kessler Heck': 'RR', 'Kessler Rennen': 'MR', 'Kessler Falz': 'MR',
    'Stern Donner': 'FR', 'Stern Orkan': 'FR', 'Stern Hagel': 'FR',
    'Rhein Strom': 'AWD', 'Rhein Vierkant': 'AWD', 'Rhein Kiesel': 'AWD',
    'Montclair Aube': 'AWD', 'Montclair Tonnerre': 'AWD', 'Montclair Apogee': 'AWD',
    'Vesper Skymning': 'MR', 'Vesper Blixt': 'MR', 'Vesper Isvind': 'MR',
    'Dunmore Thunderhead': 'MR', 'Dunmore Thunderclap': 'MR', 'Dunmore Aurochs V8': 'FR',
    'Marlowe Vettura': 'FR', 'Marlowe Riptide': 'FR', 'Marlowe Lowtide': 'FR',
    'Homura Hibana 1.8': 'FR', 'Homura Shinku R-7': 'FR', 'Homura Kagaribi': 'FR',
    'Tsurugi Hagane': 'AWD', 'Tsurugi Kissaki': 'AWD', 'Tsurugi Kodachi': 'FR',
    'Raijin Narukami': 'FR', 'Raijin Hekireki': 'AWD', 'Raijin Raiun': 'AWD',
    'Mitaka Tsubute': 'FR', 'Mitaka Tobiuo': 'FR', 'Mitaka Halo': 'FR',
    'Hanabi Senrin': 'FF', 'Hanabi Botan': 'FR', 'Hanabi Yanagi': 'MR',
    'Kestrel Fledgling 1.6': 'MR', 'Kestrel Merlin': 'MR', 'Kestrel Windhover': 'MR',
    'Corvina Lisca': 'MR', 'Corvina Ricciola': 'FR', 'Corvina Spigola': 'FR',
    'Brandt Funke': 'MR', 'Brandt Glut': 'FR', 'Brandt Amboss': 'FR',
    'Cavallo Capostipite': 'MR',
    'Pennine Tyke': 'FF', 'Pennine Nipper': 'FF', 'Pennine Scallywag': 'FF',
    'Aurelian Pulce': 'FF', 'Aurelian Calabrone 1.4T': 'FF', 'Aurelian Cicala': 'FR',
    'Ardent Braise Turbo': 'MR', 'Ardent Luciole': 'FF', 'Ardent Etincelle': 'FF',
    'Mizuho Toge': 'AWD', 'Mizuho Inaho': 'FR', 'Mizuho Daichi': 'AWD',
    'Suzuri Mame': 'FR', 'Suzuri Kobachi': 'FF', 'Suzuri Tsubu': 'FF',
    'Redback Jarrah': 'FR', 'Redback Ironbark Sedan': 'FR', 'Redback Ironbark Ute': 'FR', 'Redback Funnelweb': 'FR',
    'Wattle Waratah': 'FR', 'Wattle Grevillea Turbo': 'FR', 'Wattle Mulga Ute': 'FR', 'Wattle Boronia': 'FR',
    'Bunyip Currawong': 'FR', 'Bunyip Yowie': 'FR', 'Bunyip Bellbird': 'FR',
    'Banksia Skink': 'FR', 'Banksia Quoll': 'FR', 'Banksia Gecko': 'FR',
    'Haeju Baram': 'FF', 'Haeju Pado': 'FF', 'Haeju Beongae 3.8': 'FR',
    'Skald Kvad': 'FF', 'Skald Drapa Turbo': 'FF', 'Skald Kenning': 'FF',
}

def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')

def table_rows(heading, first_cell):
    start = GDD.index(heading)
    rows = []
    for line in GDD[start:].splitlines()[1:]:
        if line.startswith('|') and not line.startswith('| ---') and not line.startswith(first_cell):
            rows.append([c.strip() for c in line.strip('|').split('|')])
        elif rows and not line.startswith('|'):
            break
    return rows

manufacturers = []
for name, home, mtype, character in table_rows('**Manufacturers**', '| Fictional |'):
    manufacturers.append({'id': slug(name), 'name': name, 'homeCountry': COUNTRY[home],
                          'type': TYPE[mtype], 'character': character})
by_name = {m['name']: m for m in manufacturers}

models = []
for name, tier, kg, tyre, ps in table_rows('**Models** (max tyre', '| Fictional model |'):
    maker = by_name[name.split(' ')[0]]
    kerb = int(kg.replace(',', ''))
    max_tyre = int(tyre.replace(' mm', ''))
    assert round(kerb / 5 + 40) == max_tyre, name
    horsepower = int(ps.replace(',', ''))
    models.append({
        'id': slug(name), 'manufacturerId': maker['id'], 'name': name,
        'tier': 'unique' if tier.startswith('(') else tier.lower(),
        'kerbKg': kerb, 'maxTyreMm': max_tyre, 'ps': horsepower, 'layout': LAYOUT[name],
        'generation': 1, 'introducedYear': 2031, 'retiredYear': None, 'predecessorId': None,
        'priceNew': 0 if tier.startswith('(') else round((15000 + 280 * horsepower) * TIER_MULT[tier] / 100) * 100,
    })

assert len(manufacturers) == 31 and len(models) == 96, (len(manufacturers), len(models))
for m in manufacturers:
    assert 2 <= sum(1 for x in models if x['manufacturerId'] == m['id']) <= 5, m['name']
json.dump(manufacturers, open('data/manufacturers.json', 'w'), indent=2, ensure_ascii=False)
json.dump(models, open('data/car_models.json', 'w'), indent=2, ensure_ascii=False)
print(len(manufacturers), 'manufacturers,', len(models), 'models')
