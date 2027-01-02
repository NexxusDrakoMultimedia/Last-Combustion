// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import type { Database } from 'sql.js';
import {
  bringForwardTo,
  calendarView,
  skipTime as skipTimeDb,
  type CalendarView,
} from '../db/calendar';
import type { SkipMode } from '../sim/calendar';
import { contactsBook, type Contact, type ContactType } from '../db/contacts';
import { pressView, type PressView } from '../db/press';
import {
  courseMap as dbCourseMap,
  defaultMapRound,
  mapRounds as dbMapRounds,
  type CourseMapData,
} from '../db/coursemap';
import { ghostView, setGhost as dbSetGhost, type GhostPick, type GhostView } from '../db/ghost';
import { highlightTotal, newsFeed, type NewsLine } from '../db/news';
import { liveRivalryCount } from '../db/rivalries';
import { rivalryBoard, type RivalryBoardRow } from '../db/rivalryboard';
import {
  answerCard as dbAnswerCard,
  liveStoryCount,
  storyBoard,
  type StoryBoard,
} from '../db/storylines';
import { converse as dbConverse, socialView, type SocialView } from '../db/social';
import type { Manner } from '../sim/social';
import { create } from 'zustand';
import { createCareer, readCareer, type CareerRow } from '../db/career';
import { getSchemaVersion } from '../db/migrate';
import { IncompatibleSaveError, isCompatibleSave } from '../db/save-file';
import { createNewDatabase, loadFromSlot, packDatabase, saveToSlot } from '../db/session';
import { settleRound, type RoundSettlement } from '../db/finance';
import {
  nextFinalRound,
  playFinal,
  setFinalCall,
  startFinal,
  stepFinal,
  type FinalSummary,
} from '../db/final';
import { ensureCurrentBusinesses } from '../db/business';
import { finalView, prelimView, type FinalView, type PrelimView } from '../db/racewatch';
import { nextRoundNumber, setPrelimPlan, startPrelims, type PrelimSummary } from '../db/prelims';
import {
  playNextPrelimDay,
  playPrelimsOnTheDays,
  stepPrelims,
  type PrelimStep,
} from '../db/raceday';
import { hubView, type HubView } from '../db/hub';
import { foundPlayerGarage, type OwnerSetup } from '../db/player';
import { endSeason, type SeasonEnd } from '../db/season';
import {
  chooseStarter,
  createStarterOffers,
  starterOffers,
  type StarterOffers,
} from '../db/starter';
import {
  fitPart as dbFitPart,
  removePart as dbRemovePart,
  upgradeView,
  type UpgradeView,
} from '../db/upgrades';
import type { PartCategory } from '../sim/upgrades';
import { freeAgents, type FreeAgent, type SalaryHint } from '../db/freeagents';
import {
  addEntry as dbAddEntry,
  garageEntries,
  ownedCars,
  removeEntry as dbRemoveEntry,
  setEntryCar,
  setEntryDriver,
  type GarageEntry,
  type OwnedCar,
} from '../db/garage';
import {
  offerDriverContract,
  openDriverNegotiation,
  type ContractOutcome,
} from '../db/negotiation';
import {
  buyNewCar,
  buyUsedCar,
  dealerOffers,
  openListings,
  refreshUsedMarket,
  sellToDealer,
  type DealerOffer,
  type Listing,
  type Purchase,
} from '../db/market';
import {
  auctionCycle,
  consignCar,
  currentAuction,
  ensureAuction,
  placeBid as dbPlaceBid,
  type AuctionClosing,
  type AuctionView,
} from '../db/auction';
import { startNextSeason, type Rollover } from '../db/rollover';
import { dailyLifeView, moveDriver, type DailyLifeView } from '../db/daily';
import { setTraining as dbSetTraining, trainedDrivers, type TrainedDriver } from '../db/training';
import { garageFinance, type GarageFinance } from '../db/finance';
import {
  activeSponsorDeal,
  approachableSponsors,
  offerSponsorDeal,
  openSponsorNegotiation,
  type SponsorOutcome,
} from '../db/sponsors';
import {
  garageGear,
  renewGear as dbRenewGear,
  restoreChassis as dbRestoreChassis,
  serviceParts as dbServiceParts,
  type GearCondition,
} from '../db/repairs';
import { persistWorld, readWorldSummary, type WorldSummary } from '../db/world';
import { generateWorld } from '../sim/worldgen';
import type { MessageKey, MessageValues } from '../i18n';
import {
  ledgerSummary,
  ledgerYears,
  transactions,
  type LedgerSummary,
  type TransactionsView,
} from '../db/ledger';
import { ledgerCsv, type LedgerFilter } from '../sim/ledger';
import {
  buyBackShares as dbBuyBackShares,
  injectCapital as dbInjectCapital,
  issueShares as dbIssueShares,
  ownershipView,
  type OwnershipView,
} from '../db/equity';
import {
  buyStake as dbBuyStake,
  launchTakeover as dbLaunchTakeover,
  sellStake as dbSellStake,
} from '../db/investments';
import {
  readCapTable,
  readInvestmentTargets,
  readTakeover,
  readWealth,
  type CapTableReading,
  type InvestmentTargetReading,
  type TakeoverEstimate,
  type WealthReading,
} from '../db/captable';
import { buildFacility, facilityViews, type FacilityView } from '../db/facilities';
import type { FacilityKind } from '../sim/facilities';
import {
  dismissExecutive,
  executiveCandidateViews,
  executiveMarketViews,
  executiveCapacity,
  garageExecutives,
  recentDepartures,
  offerExecutiveContract,
  openExecutiveMarketNegotiation,
  openExecutiveNegotiation,
  type Executive,
  type ExecutiveDeparture,
  type ExecutiveOutcome,
  type ExecutiveOfferView,
} from '../db/executives';
import {
  activeYearsOf,
  dragonDriverIds,
  flagsOf,
  vyktoryHappened,
  greylinkedKeys,
  registryPage,
  type RegistryPage,
  type RegistryTarget,
} from '../db/registry';
import { gameView, type GameView } from '../db/gameinfo';
import { recordBook, type RecordBook } from '../db/records';
import {
  fullStandings,
  roundClassification,
  seasonYears,
  type FullStandings,
  type RoundClassification,
} from '../db/tables';
import {
  offerSupplyContract,
  openSupplyNegotiation,
  supplyView,
  type SupplyOutcome,
  type SupplyView,
} from '../db/supply';
import type { SupplyCategory } from '../sim/supply';
import { BUILT_ROLES, type ExecutiveRole } from '../sim/executives';
import {
  fireMechanic,
  garageCrewStrength,
  garageStaff,
  hireMechanic,
  mechanicCandidateViews,
  type Mechanic,
  type MechanicOfferView,
} from '../db/staff';
import { inspectCar } from '../db/inspection';
import { negotiationHint } from '../db/knowledge';
import type { AmountRange, Reading } from '../sim/scouting';
import {
  assignScout,
  clearAssignment,
  fireScout,
  garageScouts,
  hireScout,
  recentScoutRetirements,
  risingDrivers,
  scoutCandidates,
  type HiredScout,
  type RisingDriver,
  type ScoutRetirement,
} from '../db/scouts';
import type { ScoutFocus, ScoutOffer, Subject } from '../sim/scouting';
import type { Call } from '../sim/final/engine';
import type { RunPlan } from '../sim/prelim/lap';
import { ledgerDeltas, safeMessage, track, trackDesign } from '../platform/telemetry';
import { breakCounts } from '../db/companies';
import { part as partData, partSuppliers } from '../sim/upgrades';
import { loadSettings, saveSetting } from '../platform/settings';
import { getServices } from './services';

/**
 * The database is the single source of truth. This store only holds a small read-model for
 * the UI and a handle to the open database; it never owns game data (see the GDD,
 * "Technical architecture").
 */
let openDb: Database | undefined;

/** The player's ledger totals when telemetry last looked, so only new money movements are reported. */
let ledgerSeen: { db: Database; totals: Record<string, number> } | undefined;

/** Reports the money that has moved in the player's garage since the last look (a source or a sink per category). */
function trackMoney(db: Database): void {
  const garageId = playerGarageId(db);
  if (garageId === null) {
    ledgerSeen = undefined;
    return;
  }
  const totals = garageFinance(db, garageId).byCategory;
  if (ledgerSeen?.db === db)
    for (const event of ledgerDeltas(ledgerSeen.totals, totals)) track(event);
  ledgerSeen = { db, totals };
}

/** Reports a car the player's garage has bought, by where it came from and what sort of car it is. */
function trackCarBought(db: Database, from: 'Dealer' | 'Used', bought: Purchase): void {
  const tier = db.exec(
    'SELECT m.tier FROM car c JOIN car_model m ON m.id = c.car_model_id WHERE c.id = ?',
    [bought.carId],
  )[0]?.values[0]?.[0];
  trackDesign(bought.price, 'Car', 'Buy', from, String(tier ?? 'unknown'));
}

/** The player's garage id, or null before one exists. */
function playerGarageId(db: Database): number | null {
  const v = db.exec('SELECT id FROM garage WHERE is_player = 1')[0]?.values[0]?.[0];
  return typeof v === 'number' ? v : null;
}

/** How far a step in a final being watched goes. */
export type WatchStep = 'sector' | 'lap' | 'incident' | 'end';

export interface ActiveNegotiation {
  id: number;
  driverId: number;
  name: string;
  /** What the player reads of a fair salary: a range, exact for their own drivers, or none. */
  fair: SalaryHint | null;
  patience: number;
  last?: ContractOutcome;
}

export interface ActiveSponsorNegotiation {
  id: number;
  stableId: string;
  name: string;
  /** What the player reads of a fair fee: a range that narrows with what they know of the sponsor. */
  fair: AmountRange | null;
  patience: number;
  last?: SponsorOutcome;
}

/** The player's title sponsor and the sponsors they could approach. */
export interface SponsorsView {
  deal: { sponsor: string; seasonFee: number; endYear: number } | undefined;
  approachable: { stableId: string; name: string; tier: string }[];
}

export interface ActiveExecutiveNegotiation {
  id: number;
  /** Put forward by an agency, or taken from the job market. */
  source: 'Agency' | 'Market';
  role: ExecutiveRole;
  name: string;
  /** What the player reads of their skill. */
  skill: Reading;
  /** What the player reads of a fair salary. */
  fair: AmountRange | null;
  patience: number;
  last?: ExecutiveOutcome;
}

export interface ActiveSupplyNegotiation {
  id: number;
  supplierId: number;
  name: string;
  category: SupplyCategory;
  /** What the player reads of the fair discount, as fractions. */
  fair: AmountRange | null;
  patience: number;
  last?: SupplyOutcome;
}

export interface Notice {
  key: MessageKey;
  values?: MessageValues;
}

interface CareerState {
  status: 'idle' | 'busy' | 'ready';
  schemaVersion: number | undefined;
  career: CareerRow | undefined;
  world: WorldSummary | undefined;
  nextRound: number | null;
  nextFinal: number | null;
  /** The timing screen of the final under way, if one has been started and not finished. */
  finalWatch: FinalView | null;
  /** The timing screen of the prelims under way, if they have been started and not finished. */
  prelimWatch: PrelimView | null;
  prelims: PrelimSummary | undefined;
  final: FinalSummary | undefined;
  settlement: RoundSettlement | undefined;
  hub: HubView | undefined;
  starter: StarterOffers | undefined;
  cars: OwnedCar[];
  agents: FreeAgent[];
  negotiation: ActiveNegotiation | undefined;
  upgrades: UpgradeView[];
  gear: GearCondition[];
  trained: TrainedDriver[];
  /** Where the garage's drivers live and what daily life is doing for them. */
  daily: DailyLifeView | undefined;
  entries: GarageEntry[];
  sponsors: SponsorsView | undefined;
  money: GarageFinance | undefined;
  /** The financial years the player's garage has books for (newest first), and the summary of the one being looked at. */
  ledgerYears: number[];
  /** Who owns the player's garage, what it is worth and how that has moved. */
  ownership: OwnershipView | undefined;
  /** The owner's own wealth: personal cash and shares held in other garages. */
  wealth: WealthReading | undefined;
  /** The computer garages the owner could invest in (read when the Investments tab opens), and the one being looked at. */
  investments: InvestmentTargetReading[];
  contacts: Contact[];
  calendar: CalendarView | undefined;
  social: SocialView | undefined;
  press: PressView | undefined;
  /** The latest news of the whole world, newest first. */
  news: NewsLine[];
  /** The map of a round's course, and the rounds that can be looked at. */
  courseMap: CourseMapData | undefined;
  /** The ghost record: what is on offer for the next prelims, the picks and how the last ones went. */
  ghost: GhostView;
  mapRounds: number[];
  /** The live rivalries of the player's drivers. */
  rivalries: RivalryBoardRow[];
  /** The pending event cards and the live storylines of the player's drivers. */
  story: StoryBoard;
  /** The cap table of the garage being looked at, as the player reads it (never the true numbers), and an estimate of a bid for it. */
  investment: CapTableReading | undefined;
  takeoverEstimate: TakeoverEstimate | undefined;
  ledgerView: LedgerSummary | undefined;
  /** The ledger lines on show in the Transactions tab, and the filter that picked them. */
  transactionsFilter: LedgerFilter | undefined;
  transactionsView: TransactionsView | undefined;
  /** The mechanics the garage employs, the ones on offer, and how well they cover its entries (0 to 1). */
  staff: Mechanic[];
  staffOffers: MechanicOfferView[];
  crew: number;
  /** The scouts the garage employs and the ones on offer. */
  scouts: HiredScout[];
  /** The scouts who retired in the year that has just begun. */
  scoutRetirements: ScoutRetirement[];
  scoutOffers: ScoutOffer[];
  /** Young drivers the Head of Scouting has heard of (none without one). */
  risingDrivers: RisingDriver[];
  /** The executives the garage employs, the slots its prestige allows, and who is on offer for each empty role. */
  executives: Executive[];
  executiveCapacity: { slots: number; used: number };
  executiveOffers: {
    role: ExecutiveRole;
    offers: ExecutiveOfferView[];
    /** People from the job market on offer for the role. */
    market: (ExecutiveOfferView & { id: number })[];
  }[];
  executiveNegotiation: ActiveExecutiveNegotiation | undefined;
  /** The executives lost to retirement or a rival this year. */
  executiveDepartures: ExecutiveDeparture[];
  /** The garage's utility, fuel and logistics suppliers, markets and contracts. */
  supply: SupplyView | undefined;
  supplyNegotiation: ActiveSupplyNegotiation | undefined;
  /** The garage's facilities, at their levels, with what the next level costs. */
  facilities: FacilityView[];
  /** The record book and the champions and awards of every finished season (read when the Almanac opens). */
  recordBook: RecordBook | undefined;
  /** The Game screen's figures (read when the panel opens). */
  gameView: GameView | undefined;
  /** The seasons in the save, and the full tables and round classification last asked for (read when the Season panel needs them). */
  years: number[];
  /** The Registry: where the player has been (newest last) and the page now showing. */
  registryTrail: RegistryTarget[];
  registryPage: RegistryPage | undefined;
  /** A round's results the player asked to see (from a link): the Season panel opens on them. */
  resultsFocus: { year: number; round: number; session: 'prelims' | 'final' } | undefined;
  /** The dragon-blooded drivers, who carry the dragon mark wherever their name is a link. */
  dragonDrivers: ReadonlySet<number>;
  /** Everything greylinked (`driver:12`, `car:7`, `garage:3`): listed apart, with grey links. */
  greylinked: ReadonlySet<string>;
  /** When each driver, garage and car was active (`driver:12`): first season and last, or null while active. */
  activeYears: ReadonlyMap<string, readonly [number, number | null]>;
  /** The flag code of each driver and garage (`driver:12`), and whether Australia has become Vyktory. */
  flags: ReadonlyMap<string, string>;
  vyktory: boolean;
  standingsView: FullStandings | undefined;
  classificationView: RoundClassification | undefined;
  /** The auction that is open now, with each lot as the player sees it. */
  auction: AuctionView | undefined;
  /** What the last auction to close meant for the player. */
  auctionClosing: AuctionClosing | undefined;
  /** The new cars dealers sell, at the price the player's garage pays. */
  dealer: DealerOffer[];
  sponsorNegotiation: ActiveSponsorNegotiation | undefined;
  listings: Listing[];
  seasonEnd: SeasonEnd | undefined;
  rollover: Rollover | undefined;
  slotsInUse: number;
  /** Slots holding a save from an earlier, incompatible version (see `isCompatibleSave`). */
  incompatibleSlots: number;
  notice: Notice | undefined;
  createTestCareer(): Promise<void>;
  startCareer(setup: OwnerSetup): Promise<void>;
  chooseStarter(carId: number, driverId: number): Promise<void>;
  buyListing(listingId: number): Promise<void>;
  /** Pays to inspect a car for sale, which takes it to exact for this sale. */
  inspectCar(carId: number): Promise<void>;
  negotiate(driverId: number): Promise<void>;
  offerContract(salary: number, years: number, garageShare?: number): Promise<void>;
  endNegotiation(): void;
  negotiateSponsor(stableId: string): Promise<void>;
  offerSponsor(fee: number, years: number): Promise<void>;
  endSponsorNegotiation(): void;
  seatDriver(driverId: number): Promise<void>;
  fitPart(carId: number, partId: string): Promise<void>;
  removePart(carId: number, category: PartCategory): Promise<void>;
  serviceParts(carId: number): Promise<void>;
  restoreCar(carId: number): Promise<void>;
  renewGear(driverId: number, itemId: string): Promise<void>;
  setTraining(driverId: number, level: number): Promise<void>;
  moveDriverHome(driverId: number, place: string): Promise<void>;
  raceCar(carId: number): Promise<void>;
  negotiateExecutive(role: ExecutiveRole, offer: number): Promise<void>;
  negotiateMarketExecutive(role: ExecutiveRole, executiveId: number): Promise<void>;
  offerExecutive(salary: number, years: number): Promise<void>;
  endExecutiveNegotiation(): void;
  negotiateSupply(supplierId: number): Promise<void>;
  offerSupply(discount: number, years: number): Promise<void>;
  endSupplyNegotiation(): void;
  buildFacility(kind: FacilityKind): Promise<void>;
  loadInvestments(): void;
  loadContacts(): void;
  continueTime(): Promise<void>;
  skipTime(mode: SkipMode): Promise<void>;
  loadSocial(): void;
  loadPress(): void;
  loadRivalries(): void;
  loadStory(): void;
  loadGhost(): void;
  setGhostPick(entryId: number, pick: GhostPick | null): Promise<void>;
  loadCourseMap(round?: number): void;
  answerStoryCard(cardId: number, choice: string): Promise<void>;
  converse(target: { type: ContactType; id: number } | null, manner: Manner): Promise<void>;
  lookAtInvestment(garageId: number | null): void;
  estimateTakeover(garageId: number, premium: number): void;
  buyStake(holdingId: number): Promise<void>;
  sellStake(garageId: number): Promise<void>;
  launchTakeover(garageId: number, premium: number): Promise<void>;
  issueShares(investor: number, amount: number): Promise<void>;
  buyBackShares(holdingId: number, shares: number, by: 'garage' | 'owner'): Promise<void>;
  injectCapital(amount: number): Promise<void>;
  loadRecords(): void;
  loadGame(): void;
  openRegistry(target: RegistryTarget): void;
  openResults(year: number, round: number, session: 'prelims' | 'final'): void;
  clearResultsFocus(): void;
  registryBack(): void;
  closeRegistry(): void;
  loadLedger(year: number): void;
  loadTransactions(filter: LedgerFilter): void;
  exportLedger(): Promise<void>;
  loadStandings(year: number): void;
  loadClassification(year: number, round: number): void;
  dismissExecutive(executiveId: number): Promise<void>;
  hireMechanic(offer: number): Promise<void>;
  fireMechanic(staffId: number): Promise<void>;
  hireScout(offer: number, focus: ScoutFocus): Promise<void>;
  fireScout(scoutId: number): Promise<void>;
  assignScout(scoutId: number, subject: Subject | null): Promise<void>;
  buyNewCar(modelId: number): Promise<void>;
  sellCar(carId: number): Promise<void>;
  placeBid(lotId: number, amount: number): Promise<void>;
  consign(carId: number, reserve: number): Promise<void>;
  addEntry(carId: number, driverId: number): Promise<void>;
  removeEntry(raceNumber: number): Promise<void>;
  finishSeason(): Promise<void>;
  newSeason(): Promise<void>;
  runNextPrelims(): Promise<void>;
  /** Plays one prelim day of the next round (starting its prelims if need be), then stops. */
  playPrelimDay(): Promise<void>;
  /** Whether Continue stops after every prelim day instead of playing the prelims through. */
  stopEveryDay: boolean;
  /** Continue opens the Race screen when a race is due (kept with the saved settings). */
  watchRaces: boolean;
  setWatchRaces(value: boolean): void;
  setStopEveryDay(value: boolean): void;
  runNextFinal(): Promise<void>;
  /** Starts the prelims of the next round (or picks them up under way) so they can be watched and stepped. */
  watchPrelims(): Promise<void>;
  /** Plays on in prelims being watched: a run, ten runs, the rest of the day, or the rest of the prelims. */
  stepPrelimWatch(mode: PrelimStep): Promise<void>;
  /** Gives one of the player's runs in the prelims being watched a plan (null goes back to steady). */
  planRun(entryId: number, plan: RunPlan | null): Promise<void>;
  /** Starts the next final (or picks up one under way) so it can be watched and stepped. */
  watchFinal(): Promise<void>;
  /** Plays on in a final being watched: a sector, a lap, to the next incident, or to the flag. */
  stepFinalWatch(mode: WatchStep): Promise<void>;
  /** Sets the call of one of the player's cars in the final being watched (null leaves it to the computer). */
  callFinal(entryId: number, call: Call | null): Promise<void>;
  saveSlot1(): Promise<void>;
  loadSlot1(): Promise<void>;
  exportFile(): Promise<void>;
  refreshSlots(): Promise<void>;
  /** Downloads each incompatible save as it is, so the player can keep a copy. */
  backupOldSaves(): Promise<void>;
}

/** The view of a garage the owner is looking at, or undefined if there is none or it has closed since. */
function investmentNow(db: Database, garageId: number | undefined): CapTableReading | undefined {
  if (garageId === undefined) return undefined;
  try {
    return readCapTable(db, garageId);
  } catch {
    return undefined;
  }
}

/** The timing screen of the prelims of the next round, if they are under way. */
function prelimWatchOf(db: Database): PrelimView | null {
  const round = nextRoundNumber(db);
  return round === null ? null : prelimView(db, round);
}

/** The timing screen of the next final, if it is under way. */
function finalWatchOf(db: Database): FinalView | null {
  const round = nextFinalRound(db);
  return round === null ? null : finalView(db, round);
}

function describeError(error: unknown): Notice {
  if (error instanceof IncompatibleSaveError) return { key: 'save.incompatible' };
  return {
    key: 'debug.error',
    values: { message: error instanceof Error ? error.message : String(error) },
  };
}

export const useCareerStore = create<CareerState>()((set, get) => {
  /** Refreshes the read-model from the open database. */
  const refresh = (db: Database) => {
    trackMoney(db);
    set({
      status: 'ready',
      schemaVersion: getSchemaVersion(db),
      career: readCareer(db),
      world: readWorldSummary(db),
      nextRound: nextRoundNumber(db),
      calendar: calendarView(db),
      nextFinal: nextFinalRound(db),
      finalWatch: finalWatchOf(db),
      prelimWatch: prelimWatchOf(db),
      hub: hubView(db),
      dragonDrivers: dragonDriverIds(db),
      greylinked: greylinkedKeys(db),
      activeYears: activeYearsOf(db),
      flags: flagsOf(db),
      vyktory: vyktoryHappened(db),
      starter: starterOffers(db),
      cars: playerGarageId(db) === null ? [] : ownedCars(db, playerGarageId(db)!),
      listings: openListings(db, playerGarageId(db) ?? undefined),
      agents: playerGarageId(db) === null ? [] : freeAgents(db, playerGarageId(db)!),
      gear: playerGarageId(db) === null ? [] : garageGear(db, playerGarageId(db)!),
      trained: playerGarageId(db) === null ? [] : trainedDrivers(db, playerGarageId(db)!),
      daily: playerGarageId(db) === null ? undefined : dailyLifeView(db, playerGarageId(db)!),
      entries: playerGarageId(db) === null ? [] : garageEntries(db, playerGarageId(db)!),
      sponsors:
        playerGarageId(db) === null
          ? undefined
          : {
              deal: activeSponsorDeal(
                db,
                playerGarageId(db)!,
                Number(readCareer(db)!.gameDate.slice(0, 4)),
              ),
              approachable: approachableSponsors(db, playerGarageId(db)!),
            },
      money: playerGarageId(db) === null ? undefined : garageFinance(db, playerGarageId(db)!),
      ledgerYears: playerGarageId(db) === null ? [] : ledgerYears(db, playerGarageId(db)!),
      ownership: playerGarageId(db) === null ? undefined : ownershipView(db, playerGarageId(db)!),
      wealth: playerGarageId(db) === null ? undefined : readWealth(db, playerGarageId(db)!),
      // The garage being looked at moves on when money does; one that has closed is dropped.
      investment: investmentNow(db, get().investment?.garageId),
      // The summary on show moves on when money does.
      transactionsView:
        playerGarageId(db) === null || !get().transactionsFilter
          ? undefined
          : transactions(db, playerGarageId(db)!, get().transactionsFilter),
      ledgerView:
        playerGarageId(db) === null ||
        !get().ledgerView ||
        !ledgerYears(db, playerGarageId(db)!).includes(get().ledgerView!.year)
          ? undefined
          : ledgerSummary(db, playerGarageId(db)!, get().ledgerView!.year),
      executives: playerGarageId(db) === null ? [] : garageExecutives(db, playerGarageId(db)!),
      executiveDepartures:
        playerGarageId(db) === null ? [] : recentDepartures(db, playerGarageId(db)!),
      executiveCapacity:
        playerGarageId(db) === null
          ? { slots: 0, used: 0 }
          : executiveCapacity(db, playerGarageId(db)!),
      executiveOffers:
        playerGarageId(db) === null
          ? []
          : BUILT_ROLES.filter(
              (role) => !garageExecutives(db, playerGarageId(db)!).some((e) => e.role === role),
            ).map((role) => ({
              role,
              offers: executiveCandidateViews(db, playerGarageId(db)!, role),
              market: executiveMarketViews(db, playerGarageId(db)!, role),
            })),
      years: seasonYears(db),
      supply: playerGarageId(db) === null ? undefined : supplyView(db, playerGarageId(db)!),
      facilities: playerGarageId(db) === null ? [] : facilityViews(db, playerGarageId(db)!),
      staff: playerGarageId(db) === null ? [] : garageStaff(db, playerGarageId(db)!),
      staffOffers:
        playerGarageId(db) === null ? [] : mechanicCandidateViews(db, playerGarageId(db)!),
      crew: playerGarageId(db) === null ? 0 : garageCrewStrength(db, playerGarageId(db)!),
      scouts: playerGarageId(db) === null ? [] : garageScouts(db, playerGarageId(db)!),
      scoutRetirements:
        playerGarageId(db) === null ? [] : recentScoutRetirements(db, playerGarageId(db)!),
      scoutOffers: playerGarageId(db) === null ? [] : scoutCandidates(db, playerGarageId(db)!),
      risingDrivers: playerGarageId(db) === null ? [] : risingDrivers(db, playerGarageId(db)!),
      auction: playerGarageId(db) === null ? undefined : currentAuction(db, playerGarageId(db)!),
      dealer: playerGarageId(db) === null ? [] : dealerOffers(db, playerGarageId(db)!),
      upgrades:
        playerGarageId(db) === null
          ? []
          : ownedCars(db, playerGarageId(db)!).map((c) =>
              upgradeView(db, playerGarageId(db)!, c.carId),
            ),
    });
  };

  /** Everything that follows the flag: the round's books, the auction, the press and the counts reported. */
  const afterFinal = (db: Database, round: number, summary: FinalSummary) => {
    const settlement = settleRound(db, round);
    // The auction house closes its auction between rounds and opens the next one.
    const closing = playerGarageId(db) === null ? undefined : auctionCycle(db, playerGarageId(db));
    refresh(db);
    set({ auctionClosing: closing });
    track({
      kind: 'progression',
      status: 'Complete',
      path: ['Season', `Y${get().hub?.year ?? 0}`, `R${round}`],
    });
    // How many rivalries the world holds after the race (a count, no names).
    track({ kind: 'design', id: 'Rivalry:Live', value: liveRivalryCount(db) });
    // How many storylines are running (a count, no names), and the cards they hold for the player.
    track({ kind: 'design', id: 'Story:Live', value: liveStoryCount(db) });
    // How many crashes have made the highlight reel so far (a count, no names).
    track({ kind: 'design', id: 'Crash:Highlights', value: highlightTotal(db) });
    set({ story: storyBoard(db) });
    set({ final: summary, settlement });
  };

  const run = async (action: () => Promise<Notice | undefined>, name?: string) => {
    const before = get().status;
    set({ status: 'busy' });
    try {
      const notice = await action();
      if (name) trackDesign(undefined, 'Action', name);
      set({ status: openDb ? 'ready' : before, notice });
      await get().refreshSlots();
    } catch (error) {
      track({
        kind: 'error',
        severity: 'Error',
        message: safeMessage(error instanceof Error ? error.message : String(error)),
      });
      set({ status: openDb ? 'ready' : before, notice: describeError(error) });
    }
  };

  return {
    status: 'idle',
    schemaVersion: undefined,
    career: undefined,
    world: undefined,
    nextRound: null,
    nextFinal: null,
    finalWatch: null,
    prelimWatch: null,
    prelims: undefined,
    final: undefined,
    settlement: undefined,
    hub: undefined,
    starter: undefined,
    cars: [],
    agents: [],
    negotiation: undefined,
    upgrades: [],
    gear: [],
    trained: [],
    daily: undefined,
    entries: [],
    sponsors: undefined,
    money: undefined,
    ledgerYears: [],
    ownership: undefined,
    wealth: undefined,
    investments: [],
    contacts: [],
    calendar: undefined,
    social: undefined,
    press: undefined,
    news: [],
    courseMap: undefined,
    ghost: { available: false, round: null, options: [], entries: [], results: [] },
    mapRounds: [],
    rivalries: [],
    story: { cards: [], stories: [] },
    investment: undefined,
    takeoverEstimate: undefined,
    ledgerView: undefined,
    transactionsFilter: undefined,
    transactionsView: undefined,
    executives: [],
    executiveDepartures: [],
    executiveCapacity: { slots: 0, used: 0 },
    executiveOffers: [],
    executiveNegotiation: undefined,
    supply: undefined,
    facilities: [],
    supplyNegotiation: undefined,
    recordBook: undefined,
    gameView: undefined,
    years: [],
    standingsView: undefined,
    registryTrail: [],
    resultsFocus: undefined,
    dragonDrivers: new Set<number>(),
    greylinked: new Set<string>(),
    activeYears: new Map(),
    flags: new Map(),
    vyktory: false,
    registryPage: undefined,
    classificationView: undefined,
    staff: [],
    scouts: [],
    scoutRetirements: [],
    scoutOffers: [],
    risingDrivers: [],
    staffOffers: [],
    crew: 0,
    auction: undefined,
    auctionClosing: undefined,
    dealer: [],
    sponsorNegotiation: undefined,
    listings: [],
    seasonEnd: undefined,
    rollover: undefined,
    slotsInUse: 0,
    incompatibleSlots: 0,
    notice: undefined,

    startCareer: (setup) =>
      run(async () => {
        const SQL = await getServices().loadSql();
        const db = createNewDatabase(SQL);
        const masterSeed = String(Date.now());
        createCareer(db, {
          mode: 'garage_owner',
          masterSeed,
          startYear: 2031,
          difficulty: 'standard',
        });
        persistWorld(db, generateWorld(masterSeed));
        foundPlayerGarage(db, setup);
        createStarterOffers(db);
        refreshUsedMarket(db);
        ensureAuction(db);
        // The computer garages are businesses from the first day, as they are when a save is opened.
        ensureCurrentBusinesses(db);
        openDb?.close();
        openDb = db;
        set({
          prelims: undefined,
          final: undefined,
          settlement: undefined,
          seasonEnd: undefined,
          rollover: undefined,
        });
        refresh(db);
        track({ kind: 'progression', status: 'Start', path: ['Career'] });
        return undefined;
      }, 'StartCareer'),

    chooseStarter: (carId, driverId) =>
      run(async () => {
        if (!openDb) return undefined;
        chooseStarter(openDb, carId, driverId);
        refresh(openDb);
        return undefined;
      }, 'ChooseStarter'),

    inspectCar: (carId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        inspectCar(openDb, garageId, carId);
        refresh(openDb);
        return undefined;
      }, 'InspectCar'),

    buyListing: (listingId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        trackCarBought(openDb, 'Used', buyUsedCar(openDb, garageId, listingId));
        refresh(openDb);
        return undefined;
      }, 'BuyUsedCar'),

    negotiate: (driverId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const agent = get().agents.find((a) => a.driverId === driverId);
        if (garageId === null || !agent) return undefined;
        const n = openDriverNegotiation(openDb, garageId, driverId);
        set({
          negotiation: {
            id: n.id,
            driverId,
            name: agent.name,
            fair: agent.fairSalary,
            patience: n.patience,
          },
        });
        return undefined;
      }, 'DriverNegotiate'),

    offerContract: (salary, years, garageShare) =>
      run(async () => {
        const current = get().negotiation;
        if (!openDb || !current) return undefined;
        const outcome = offerDriverContract(openDb, current.id, {
          salary,
          years,
          garageShare,
        });
        refresh(openDb);
        trackDesign(Math.round(salary), 'Driver', 'Offer', outcome.kind);
        set({
          negotiation: {
            ...current,
            patience: outcome.kind === 'countered' ? outcome.patienceLeft : current.patience,
            last: outcome,
          },
        });
        return undefined;
      }, 'DriverOffer'),

    endNegotiation: () => set({ negotiation: undefined }),

    negotiateSponsor: (stableId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const sponsor = get().sponsors?.approachable.find((x) => x.stableId === stableId);
        if (garageId === null || !sponsor) return undefined;
        const n = openSponsorNegotiation(openDb, garageId, stableId);
        set({
          sponsorNegotiation: {
            id: n.id,
            stableId,
            name: sponsor.name,
            fair: negotiationHint(openDb, n.id),
            patience: n.patience,
          },
        });
        return undefined;
      }, 'SponsorNegotiate'),

    offerSponsor: (fee, years) =>
      run(async () => {
        const current = get().sponsorNegotiation;
        if (!openDb || !current) return undefined;
        const outcome = offerSponsorDeal(openDb, current.id, { fee, years });
        refresh(openDb);
        trackDesign(Math.round(fee), 'Sponsor', 'Offer', outcome.kind);
        set({
          sponsorNegotiation: {
            ...current,
            patience: outcome.kind === 'countered' ? outcome.patienceLeft : current.patience,
            last: outcome,
          },
        });
        return undefined;
      }, 'SponsorOffer'),

    endSponsorNegotiation: () => set({ sponsorNegotiation: undefined }),

    seatDriver: (driverId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const seat = openDb.exec(
          "SELECT race_number FROM entry WHERE garage_id = ? AND series = 'main' AND season_id = (SELECT MAX(id) FROM season) ORDER BY race_number LIMIT 1",
          [garageId],
        )[0]?.values[0]?.[0];
        if (garageId === null || typeof seat !== 'number') return undefined;
        setEntryDriver(openDb, garageId, seat, driverId);
        refresh(openDb);
        return undefined;
      }, 'SeatDriver'),

    fitPart: (carId, partId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        const fitting = dbFitPart(openDb, garageId, carId, partId);
        const fitted = partData(partId);
        const maker = partSuppliers.find((s) => s.id === fitted.supplierId);
        trackDesign(fitting.price, 'Part', 'Fit', fitted.category, maker?.tier ?? 'unknown');
        refresh(openDb);
        return undefined;
      }, 'FitPart'),

    removePart: (carId, category) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbRemovePart(openDb, garageId, carId, category);
        refresh(openDb);
        return undefined;
      }, 'RemovePart'),

    restoreCar: (carId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        const done = dbRestoreChassis(openDb, garageId, carId);
        refresh(openDb);
        trackDesign(done.restorations + 1, 'Car', 'Restore');
        return undefined;
      }, 'RestoreCar'),

    serviceParts: (carId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbServiceParts(openDb, garageId, carId);
        refresh(openDb);
        return undefined;
      }, 'ServiceParts'),

    renewGear: (driverId, itemId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbRenewGear(openDb, garageId, driverId, itemId);
        refresh(openDb);
        return undefined;
      }, 'RenewGear'),

    setTraining: (driverId, level) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbSetTraining(openDb, garageId, driverId, level);
        refresh(openDb);
        return undefined;
      }, 'SetTraining'),

    moveDriverHome: (driverId, place) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        moveDriver(openDb, garageId, driverId, place);
        refresh(openDb);
        return undefined;
      }, 'MoveDriver'),

    raceCar: (carId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const entry = openDb.exec(
          "SELECT race_number FROM entry WHERE garage_id = ? AND series = 'main' AND season_id = (SELECT MAX(id) FROM season) ORDER BY race_number LIMIT 1",
          [garageId],
        )[0]?.values[0]?.[0];
        if (garageId === null || typeof entry !== 'number') return undefined;
        setEntryCar(openDb, garageId, entry, carId);
        refresh(openDb);
        return undefined;
      }, 'RaceCar'),

    addEntry: (carId, driverId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbAddEntry(openDb, garageId, carId, driverId);
        refresh(openDb);
        return undefined;
      }, 'AddEntry'),

    removeEntry: (raceNumber) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbRemoveEntry(openDb, garageId, raceNumber);
        refresh(openDb);
        return undefined;
      }, 'RemoveEntry'),

    negotiateExecutive: (role, offer) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const chosen = get().executiveOffers.find((o) => o.role === role)?.offers[offer];
        if (garageId === null || !chosen) return undefined;
        const n = openExecutiveNegotiation(openDb, garageId, role, offer);
        set({
          executiveNegotiation: {
            id: n.id,
            source: 'Agency',
            role,
            name: chosen.name,
            skill: chosen.skill,
            fair: negotiationHint(openDb, n.id),
            patience: n.patience,
          },
        });
        return undefined;
      }, 'ExecutiveNegotiate'),

    negotiateMarketExecutive: (role, executiveId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const chosen = get()
          .executiveOffers.find((o) => o.role === role)
          ?.market.find((m) => m.id === executiveId);
        if (garageId === null || !chosen) return undefined;
        const n = openExecutiveMarketNegotiation(openDb, garageId, role, executiveId);
        trackDesign(undefined, 'Executive', 'MarketTalks', role);
        set({
          executiveNegotiation: {
            id: n.id,
            source: 'Market',
            role,
            name: chosen.name,
            skill: chosen.skill,
            fair: negotiationHint(openDb, n.id),
            patience: n.patience,
          },
        });
        return undefined;
      }),

    offerExecutive: (salary, years) =>
      run(async () => {
        const current = get().executiveNegotiation;
        if (!openDb || !current) return undefined;
        const outcome = offerExecutiveContract(openDb, current.id, { salary, years });
        refresh(openDb);
        trackDesign(Math.round(salary), 'Executive', 'Offer', current.role, outcome.kind);
        if (outcome.kind === 'accepted')
          trackDesign(Math.round(salary), 'Executive', 'Hired', current.source, current.role);
        set({
          executiveNegotiation: {
            ...current,
            patience: outcome.kind === 'countered' ? outcome.patienceLeft : current.patience,
            last: outcome,
          },
        });
        return undefined;
      }),

    negotiateSupply: (supplierId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        const category = get().supply?.categories.find((c) =>
          c.suppliers.some((x) => x.id === supplierId),
        );
        const chosen = category?.suppliers.find((x) => x.id === supplierId);
        if (!category || !chosen) return undefined;
        const n = openSupplyNegotiation(openDb, garageId, supplierId);
        set({
          supplyNegotiation: {
            id: n.id,
            supplierId,
            name: chosen.name,
            category: category.category,
            fair: negotiationHint(openDb, n.id, 0.0001),
            patience: n.patience,
          },
        });
        return undefined;
      }, 'SupplyNegotiate'),

    offerSupply: (discount, years) =>
      run(async () => {
        const current = get().supplyNegotiation;
        if (!openDb || !current) return undefined;
        const outcome = offerSupplyContract(openDb, current.id, { discount, years });
        refresh(openDb);
        trackDesign(Math.round(discount * 100), 'Supply', 'Offer', current.category, outcome.kind);
        set({
          supplyNegotiation: {
            ...current,
            patience: outcome.kind === 'countered' ? outcome.patienceLeft : current.patience,
            last: outcome,
          },
        });
        return undefined;
      }, 'SupplyOffer'),

    loadLedger: (year) => {
      const garageId = openDb ? playerGarageId(openDb) : null;
      if (openDb && garageId !== null) set({ ledgerView: ledgerSummary(openDb, garageId, year) });
    },

    loadTransactions: (filter) => {
      const garageId = openDb ? playerGarageId(openDb) : null;
      if (openDb && garageId !== null)
        set({
          transactionsFilter: filter,
          transactionsView: transactions(openDb, garageId, filter),
        });
    },

    exportLedger: () =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        const rows = transactions(openDb, garageId, get().transactionsFilter ?? {}).rows;
        await getServices().platform.files.exportFile(
          'ledger.csv',
          new TextEncoder().encode(ledgerCsv(rows)),
        );
        return undefined;
      }, 'ExportLedger'),

    loadStandings: (year) => {
      if (openDb) set({ standingsView: fullStandings(openDb, year) });
    },

    loadClassification: (year, round) => {
      if (openDb) set({ classificationView: roundClassification(openDb, year, round) });
    },

    openRegistry: (target) => {
      if (!openDb) return;
      try {
        const page = registryPage(openDb, target);
        trackDesign(undefined, 'Registry', 'Open', target.kind);
        const trail = get().registryTrail;
        const top = trail[trail.length - 1];
        set({
          registryPage: page,
          registryTrail:
            top && JSON.stringify(top) === JSON.stringify(target) ? trail : [...trail, target],
        });
      } catch (error) {
        set({ notice: describeError(error) });
      }
    },

    openResults: (year, round, session) => {
      trackDesign(undefined, 'Registry', 'Open', session === 'final' ? 'race' : 'prelim');
      set({ registryTrail: [], registryPage: undefined, resultsFocus: { year, round, session } });
    },

    clearResultsFocus: () => set({ resultsFocus: undefined }),

    registryBack: () => {
      const trail = get().registryTrail.slice(0, -1);
      const previous = trail[trail.length - 1];
      if (!openDb || !previous) {
        set({ registryTrail: [], registryPage: undefined });
        return;
      }
      set({ registryTrail: trail, registryPage: registryPage(openDb, previous) });
    },

    closeRegistry: () => set({ registryTrail: [], registryPage: undefined }),

    loadGame: () => {
      if (openDb) set({ gameView: gameView(openDb) });
    },

    loadRecords: () => {
      if (openDb) set({ recordBook: recordBook(openDb) });
    },

    endSupplyNegotiation: () => {
      set({ supplyNegotiation: undefined });
      if (openDb) refresh(openDb);
    },

    endExecutiveNegotiation: () => {
      set({ executiveNegotiation: undefined });
      if (openDb) refresh(openDb);
    },

    dismissExecutive: (executiveId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dismissExecutive(openDb, garageId, executiveId);
        refresh(openDb);
        return undefined;
      }, 'DismissExecutive'),

    issueShares: (investor, amount) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbIssueShares(openDb, garageId, investor, amount);
        refresh(openDb);
        return undefined;
      }, 'IssueShares'),

    buyBackShares: (holdingId, shares, by) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbBuyBackShares(openDb, garageId, holdingId, shares, by);
        refresh(openDb);
        return undefined;
      }, 'BuyBackShares'),

    injectCapital: (amount) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbInjectCapital(openDb, garageId, amount);
        refresh(openDb);
        return undefined;
      }, 'InjectCapital'),

    loadRivalries: () => {
      if (openDb) set({ rivalries: rivalryBoard(openDb) });
    },

    loadCourseMap: (round) => {
      if (!openDb) return;
      set({
        courseMap: dbCourseMap(openDb, round ?? defaultMapRound(openDb)),
        mapRounds: dbMapRounds(openDb),
      });
    },

    loadGhost: () => {
      if (openDb) set({ ghost: ghostView(openDb) });
    },

    setGhostPick: (entryId, pick) =>
      run(async () => {
        if (!openDb) return undefined;
        dbSetGhost(openDb, entryId, pick);
        if (pick !== null) track({ kind: 'design', id: 'Ghost:Picked', value: 1 });
        set({ ghost: ghostView(openDb) });
        return undefined;
      }, 'SetGhost'),

    loadStory: () => {
      if (openDb) set({ story: storyBoard(openDb) });
    },

    answerStoryCard: (cardId, choice) =>
      run(async () => {
        if (!openDb) return undefined;
        dbAnswerCard(openDb, cardId, choice);
        track({ kind: 'design', id: 'Story:CardAnswered', value: 1 });
        refresh(openDb);
        set({ story: storyBoard(openDb) });
        return undefined;
      }, 'AnswerStoryCard'),

    loadPress: () => {
      if (openDb) set({ news: newsFeed(openDb) });
      const garageId = openDb ? playerGarageId(openDb) : null;
      if (openDb && garageId !== null) set({ press: pressView(openDb, garageId) });
    },

    loadSocial: () => {
      const garageId = openDb ? playerGarageId(openDb) : null;
      if (openDb && garageId !== null) set({ social: socialView(openDb, garageId) });
    },

    converse: (target, manner) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbConverse(openDb, garageId, target, manner);
        // No target means someone new: the kind of contact only, never who.
        trackDesign(undefined, 'Social', 'Converse', target?.type ?? 'new', manner);
        set({ social: socialView(openDb, garageId), contacts: contactsBook(openDb, garageId) });
        return undefined;
      }, 'Converse'),

    skipTime: (mode) =>
      run(async () => {
        if (!openDb) return undefined;
        skipTimeDb(openDb, mode);
        refresh(openDb);
        return undefined;
      }, { day: 'SkipDay', week: 'SkipWeek', event: 'SkipToEvent', due: 'Continue' }[mode]),

    continueTime: async () => {
      if (!openDb) return;
      const view = calendarView(openDb);
      if (!view) return;
      const due = view.due;
      if (!due) return get().skipTime('due');
      if (due.kind === 'prelims' || due.kind === 'prelim_day')
        return get().stopEveryDay ? get().playPrelimDay() : get().runNextPrelims();
      if (due.kind === 'final') return get().runNextFinal();
      if (due.kind === 'end_season') return get().finishSeason();
      if (due.kind === 'new_season') return get().newSeason();
    },

    loadContacts: () => {
      const garageId = openDb ? playerGarageId(openDb) : null;
      if (openDb && garageId !== null) set({ contacts: contactsBook(openDb, garageId) });
    },

    loadInvestments: () => {
      if (openDb && playerGarageId(openDb) !== null)
        set({ investments: readInvestmentTargets(openDb) });
    },

    lookAtInvestment: (garageId) => {
      if (!openDb) return;
      set({
        investment: garageId === null ? undefined : investmentNow(openDb, garageId),
        takeoverEstimate: undefined,
      });
    },

    estimateTakeover: (garageId, premium) => {
      if (!openDb) return;
      try {
        set({ takeoverEstimate: readTakeover(openDb, garageId, premium) });
      } catch {
        set({ takeoverEstimate: undefined });
      }
    },

    buyStake: (holdingId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbBuyStake(openDb, garageId, holdingId);
        refresh(openDb);
        set({ investments: readInvestmentTargets(openDb) });
        return undefined;
      }, 'BuyStake'),

    sellStake: (targetId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbSellStake(openDb, garageId, targetId);
        refresh(openDb);
        set({ investments: readInvestmentTargets(openDb) });
        return undefined;
      }, 'SellStake'),

    launchTakeover: (targetId, premium) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        const name = investmentNow(openDb, targetId)?.name ?? '';
        const result = dbLaunchTakeover(openDb, garageId, targetId, premium);
        set({ investment: undefined });
        refresh(openDb);
        set({ investments: readInvestmentTargets(openDb) });
        return {
          key: 'investments.takeoverDone',
          values: { name, cars: result.cars, drivers: result.drivers },
        };
      }, 'LaunchTakeover'),

    buildFacility: (kind) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        buildFacility(openDb, garageId, kind);
        refresh(openDb);
        return undefined;
      }, 'BuildFacility'),

    hireMechanic: (offer) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        hireMechanic(openDb, garageId, offer);
        refresh(openDb);
        return undefined;
      }, 'HireMechanic'),

    fireMechanic: (staffId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        fireMechanic(openDb, garageId, staffId);
        refresh(openDb);
        return undefined;
      }, 'FireMechanic'),

    hireScout: (offer, focus) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        hireScout(openDb, garageId, offer, focus);
        refresh(openDb);
        return undefined;
      }, 'HireScout'),

    fireScout: (scoutId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        fireScout(openDb, garageId, scoutId);
        refresh(openDb);
        return undefined;
      }, 'FireScout'),

    assignScout: (scoutId, subject) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        if (subject) assignScout(openDb, garageId, scoutId, subject);
        else clearAssignment(openDb, garageId, scoutId);
        refresh(openDb);
        return undefined;
      }, 'AssignScout'),

    buyNewCar: (modelId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        trackCarBought(openDb, 'Dealer', buyNewCar(openDb, garageId, modelId));
        refresh(openDb);
        return undefined;
      }, 'BuyNewCar'),

    sellCar: (carId) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        sellToDealer(openDb, garageId, carId);
        refresh(openDb);
        return undefined;
      }, 'SellCar'),

    placeBid: (lotId, amount) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        if (garageId === null) return undefined;
        dbPlaceBid(openDb, garageId, lotId, amount);
        refresh(openDb);
        return undefined;
      }, 'AuctionBid'),

    consign: (carId, reserve) =>
      run(async () => {
        if (!openDb) return undefined;
        const garageId = playerGarageId(openDb);
        const auction = get().auction;
        if (garageId === null || !auction) return undefined;
        consignCar(openDb, garageId, carId, auction.id, reserve);
        refresh(openDb);
        return undefined;
      }, 'AuctionConsign'),

    finishSeason: () =>
      run(async () => {
        if (!openDb) return undefined;
        bringForwardTo(openDb, 'end_season');
        const seasonEnd = endSeason(openDb);
        refresh(openDb);
        track({
          kind: 'progression',
          status: 'Complete',
          path: ['Season', `Y${seasonEnd.year}`],
        });
        set({ seasonEnd });
        return undefined;
      }, 'FinishSeason'),

    newSeason: () =>
      run(async () => {
        if (!openDb) return undefined;
        const rollover = startNextSeason(openDb);
        for (const { kind, count } of breakCounts(openDb, rollover.year))
          trackDesign(count, 'World', 'Breaks', kind);
        ensureAuction(openDb);
        refresh(openDb);
        track({ kind: 'progression', status: 'Start', path: ['Season', `Y${rollover.year}`] });
        set({
          rollover,
          prelims: undefined,
          final: undefined,
          settlement: undefined,
          seasonEnd: undefined,
        });
        return undefined;
      }, 'NewSeason'),

    createTestCareer: () =>
      run(async () => {
        const SQL = await getServices().loadSql();
        openDb?.close();
        openDb = createNewDatabase(SQL);
        const masterSeed = String(Date.now());
        createCareer(openDb, {
          mode: 'garage_owner',
          masterSeed,
          startYear: 2031,
          difficulty: 'standard',
        });
        persistWorld(openDb, generateWorld(masterSeed));
        ensureCurrentBusinesses(openDb);
        refresh(openDb);
        return undefined;
      }),

    runNextPrelims: () =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextRoundNumber(openDb);
        if (round === null) return undefined;
        const summary = playPrelimsOnTheDays(openDb, round);
        refresh(openDb);
        track({
          kind: 'progression',
          status: 'Start',
          path: ['Season', `Y${get().hub?.year ?? 0}`, `R${round}`],
        });
        set({ prelims: summary, ghost: ghostView(openDb) });
        return undefined;
      }, 'RunPrelims'),

    playPrelimDay: () =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextRoundNumber(openDb);
        if (round === null) return undefined;
        const progress = playNextPrelimDay(openDb, round);
        refresh(openDb);
        if (progress.summary) {
          track({
            kind: 'progression',
            status: 'Start',
            path: ['Season', `Y${get().hub?.year ?? 0}`, `R${round}`],
          });
          set({ prelims: progress.summary, ghost: ghostView(openDb) });
        }
        return undefined;
      }, 'PlayPrelimDay'),

    stopEveryDay: loadSettings().stopEveryDay,
    setStopEveryDay: (value) => {
      saveSetting('stopEveryDay', value);
      trackDesign(undefined, 'Setting', 'StopEveryDay', value ? 'On' : 'Off');
      set({ stopEveryDay: value });
    },
    watchRaces: loadSettings().watchRaces,
    setWatchRaces: (value) => {
      saveSetting('watchRaces', value);
      trackDesign(undefined, 'Setting', 'WatchRaces', value ? 'On' : 'Off');
      set({ watchRaces: value });
    },

    runNextFinal: () =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextFinalRound(openDb);
        if (round === null) return undefined;
        bringForwardTo(openDb, 'final', round);
        afterFinal(openDb, round, playFinal(openDb, round));
        return undefined;
      }, 'RunFinal'),

    watchPrelims: () =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextRoundNumber(openDb);
        if (round === null) return undefined;
        // The first run starts the prelims on the day they open; the screen then shows them at the start.
        if (prelimView(openDb, round) === null) {
          bringForwardTo(openDb, 'prelims', round);
          startPrelims(openDb, round);
        }
        refresh(openDb);
        return undefined;
      }, 'WatchPrelims'),

    planRun: (entryId, plan) =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextRoundNumber(openDb);
        if (round === null || prelimView(openDb, round) === null) return undefined;
        setPrelimPlan(openDb, round, entryId, plan);
        refresh(openDb);
        return undefined;
      }, 'PlanRun'),

    stepPrelimWatch: (mode) =>
      run(
        async () => {
          if (!openDb) return undefined;
          const round = nextRoundNumber(openDb);
          if (round === null) return undefined;
          const progress = stepPrelims(openDb, round, mode);
          refresh(openDb);
          if (progress.summary) {
            track({
              kind: 'progression',
              status: 'Start',
              path: ['Season', `Y${get().hub?.year ?? 0}`, `R${round}`],
            });
            set({ prelims: progress.summary, ghost: ghostView(openDb) });
          }
          return undefined;
        },
        mode === 'run'
          ? 'WatchRun'
          : mode === 'runs'
            ? 'WatchRuns'
            : mode === 'day'
              ? 'WatchDay'
              : 'WatchPrelimsEnd',
      ),

    watchFinal: () =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextFinalRound(openDb);
        if (round === null) return undefined;
        bringForwardTo(openDb, 'final', round);
        if (finalView(openDb, round) === null) startFinal(openDb, round);
        refresh(openDb);
        return undefined;
      }, 'WatchFinal'),

    callFinal: (entryId, call) =>
      run(async () => {
        if (!openDb) return undefined;
        const round = nextFinalRound(openDb);
        if (round === null || finalView(openDb, round) === null) return undefined;
        setFinalCall(openDb, round, entryId, call);
        refresh(openDb);
        return undefined;
      }, 'CallFinal'),

    stepFinalWatch: (mode) =>
      run(
        async () => {
          if (!openDb) return undefined;
          const round = nextFinalRound(openDb);
          const view = round === null ? null : finalView(openDb, round);
          if (round === null || !view) return undefined;
          const progress =
            mode === 'sector'
              ? stepFinal(openDb, round, 1)
              : mode === 'lap'
                ? stepFinal(openDb, round, view.sectorCount - (view.progress % view.sectorCount))
                : mode === 'incident'
                  ? stepFinal(openDb, round, view.totalSectors, { untilPause: true })
                  : stepFinal(openDb, round, view.totalSectors);
          if (progress.summary) afterFinal(openDb, round, progress.summary);
          else refresh(openDb);
          return undefined;
        },
        mode === 'sector'
          ? 'WatchSector'
          : mode === 'lap'
            ? 'WatchLap'
            : mode === 'incident'
              ? 'WatchIncident'
              : 'WatchToFlag',
      ),

    saveSlot1: () =>
      run(async () => {
        if (!openDb) return undefined;
        await saveToSlot(openDb, getServices().platform.saves, 'slot1', 'Slot 1');
        return { key: 'debug.saved' };
      }, 'Save'),

    loadSlot1: () =>
      run(async () => {
        const services = getServices();
        const SQL = await services.loadSql();
        const loaded = await loadFromSlot(SQL, services.platform.saves, 'slot1');
        openDb?.close();
        openDb = loaded.db;
        if (playerGarageId(openDb) !== null) ensureAuction(openDb);
        refresh(openDb);
        return { key: 'debug.loaded' };
      }, 'Load'),

    exportFile: () =>
      run(async () => {
        if (!openDb) return undefined;
        const bytes = await packDatabase(openDb, 'Export');
        await getServices().platform.files.exportFile('career.lcsave', bytes);
        return undefined;
      }, 'Export'),

    refreshSlots: async () => {
      const { saves } = getServices().platform;
      let compatible = 0;
      let incompatible = 0;
      for (const slot of await saves.occupied()) {
        const bytes = await saves.read(slot);
        if (!bytes) continue;
        if (isCompatibleSave(bytes)) compatible += 1;
        else incompatible += 1;
      }
      set({ slotsInUse: compatible, incompatibleSlots: incompatible });
    },

    backupOldSaves: async () => {
      const { saves, files } = getServices().platform;
      for (const slot of await saves.occupied()) {
        const bytes = await saves.read(slot);
        if (bytes && !isCompatibleSave(bytes))
          await files.exportFile(`backup-${slot}.lcsave`, bytes);
      }
    },
  };
});
