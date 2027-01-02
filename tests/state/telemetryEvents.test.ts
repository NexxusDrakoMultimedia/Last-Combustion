// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../../src/db/save-file';
import { loadSql, openDatabase } from '../../src/db/sql';
import { createMemoryPlatform } from '../../src/platform/memory';
import { addSink, clearSinks, type TelemetryEvent } from '../../src/platform/telemetry';
import { useCareerStore } from '../../src/state/career.store';
import { setServices } from '../../src/state/services';

let platform: ReturnType<typeof createMemoryPlatform>;
const seen: TelemetryEvent[] = [];
const store = () => useCareerStore.getState();
const designs = () => seen.flatMap((e) => (e.kind === 'design' ? [e] : []));
const withPrefix = (prefix: string) => designs().filter((e) => e.id.startsWith(prefix));

async function started(): Promise<void> {
  await store().startCareer({
    ownerName: 'Test Owner',
    identity: 'masculine',
    birthDate: '1990-06-01',
    garageName: 'Events Test Racing',
    flag: 'AU',
    primaryColour: '#112233',
    secondaryColour: '#ddeeff',
  });
  const starter = store().starter!;
  await store().chooseStarter(starter.cars[0]!.carId, starter.drivers[0]!.driverId);
  seen.length = 0;
}

/** A new garage is too little known to appoint anyone, so its prestige is raised through a save. */
async function startedWithPrestige(): Promise<void> {
  await started();
  await store().saveSlot1();
  const { header, payload } = await decodeSave((await platform.saves.read('slot1'))!);
  const db = openDatabase(await loadSql(), payload);
  db.run('UPDATE garage SET prestige = 100 WHERE is_player = 1');
  await platform.saves.write('slot1', await encodeSave(header, db.export()));
  db.close();
  await store().loadSlot1();
  seen.length = 0;
}

describe('feature telemetry', () => {
  beforeEach(() => {
    platform = createMemoryPlatform();
    setServices({ loadSql: () => loadSql(), platform });
    useCareerStore.setState({ status: 'idle', notice: undefined });
    addSink({ send: (e) => void seen.push(e) });
  });
  afterEach(() => {
    clearSinks();
    seen.length = 0;
  });

  it('reports a dealer car bought with its tier and price', async () => {
    await started();
    const offer = [...store().dealer].sort((a, b) => a.price - b.price)[0]!;
    await store().buyNewCar(offer.modelId);
    expect(withPrefix('Car:Buy:')).toEqual([
      { kind: 'design', id: `Car:Buy:Dealer:${offer.tier}`, value: offer.price },
    ]);
  }, 120_000);

  it('reports a used car bought with its tier and price', async () => {
    await started();
    const listing = [...store().listings].sort((a, b) => a.price - b.price)[0]!;
    await store().buyListing(listing.id);
    const bought = withPrefix('Car:Buy:');
    expect(bought).toHaveLength(1);
    expect(bought[0]!.id).toMatch(/^Car:Buy:Used:[a-z]+$/);
    expect(bought[0]!.value).toBe(listing.price);
  }, 120_000);

  it('reports no purchase when the car cannot be afforded', async () => {
    await started();
    const offer = [...store().dealer].sort((a, b) => b.price - a.price)[0]!;
    await store().buyNewCar(offer.modelId);
    expect(store().notice).toBeDefined();
    expect(withPrefix('Car:Buy:')).toEqual([]);
  }, 120_000);

  it('reports a part fitted by category and maker tier, with no maker name', async () => {
    await started();
    const view = store().upgrades[0]!;
    const offer = view.offers.filter((o) => o.available).sort((a, b) => a.price - b.price)[0]!;
    await store().fitPart(view.carId, offer.part.id);
    const fitted = withPrefix('Part:Fit:');
    expect(fitted).toHaveLength(1);
    expect(fitted[0]!.id).toMatch(
      new RegExp(`^Part:Fit:${offer.part.category}:(local|regional|national|global)$`),
    );
    expect(fitted[0]!.value).toBe(offer.price);
    expect(JSON.stringify(seen)).not.toContain(offer.supplier);
  }, 120_000);

  it.each(['Agency', 'Market'] as const)(
    'reports an executive hired from the %s once they accept, with the salary',
    async (source) => {
      await startedWithPrestige();
      const role = store().executiveOffers[0]!.role;
      await store().negotiateExecutive(role, 0);
      const negotiation = store().executiveNegotiation!;
      expect(negotiation.source).toBe('Agency');
      // The market path goes through the same offer, so only the remembered source differs.
      useCareerStore.setState({ executiveNegotiation: { ...negotiation, source } });
      await store().offerExecutive(5_000_000, 2);
      expect(store().executiveNegotiation!.last?.kind).toBe('accepted');
      expect(withPrefix('Executive:Hired:')).toEqual([
        { kind: 'design', id: `Executive:Hired:${source}:${role}`, value: 5_000_000 },
      ]);
    },
    120_000,
  );

  it('reports no hire for an offer that is turned down', async () => {
    await startedWithPrestige();
    await store().negotiateExecutive(store().executiveOffers[0]!.role, 0);
    await store().offerExecutive(0, 2);
    expect(store().executiveNegotiation!.last?.kind).not.toBe('accepted');
    expect(withPrefix('Executive:Hired:')).toEqual([]);
  }, 120_000);

  it('reports the race settings being switched', () => {
    store().setWatchRaces(true);
    store().setStopEveryDay(false);
    expect(designs().map((e) => e.id)).toEqual([
      'Setting:WatchRaces:On',
      'Setting:StopEveryDay:Off',
    ]);
  });

  it('counts the Continue button as itself, not as a one day skip', async () => {
    await started();
    await store().skipTime('due');
    expect(withPrefix('Action:').map((e) => e.id)).toEqual(['Action:Continue']);
  }, 120_000);
});
