// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia

import type { TelemetryEvent, TelemetrySink } from './telemetry';

/**
 * Optional web analytics (the Google tag, the secondary telemetry tool), used only on the hosted
 * web build. The measurement ID is given at build time as `VITE_GTAG_ID`; without it nothing here
 * does anything. The Google script is loaded only once the visitor has opted in.
 */

const CONSENT_KEY = 'lc.analytics-consent';
const SCRIPT_ID = 'lc-google-tag';
const MEASUREMENT_ID = /^G-[A-Z0-9]{4,}$/;
/** 13 months in seconds, the lifetime the cookie settings promise (Google's default is two years). */
const COOKIE_SECONDS = 34_128_000;

export type Consent = 'granted' | 'denied';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** The parts of `document` that loading the tag uses. */
export interface ScriptHost {
  getElementById(id: string): unknown;
  createElement(tag: 'script'): { id: string; async: boolean; src: string };
  head: { appendChild(node: never): unknown };
  cookie: string;
}

/** The parts of `window` that the tag uses. */
export type TagWindow = Record<string, unknown>;

/** The measurement ID for this build, or undefined when analytics is not enabled. */
export function analyticsId(raw: unknown = import.meta.env.VITE_GTAG_ID): string | undefined {
  return typeof raw === 'string' && MEASUREMENT_ID.test(raw) ? raw : undefined;
}

function defaultStore(): KeyValueStore | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** The visitor's saved choice, or undefined if they have not chosen (or storage is blocked). */
export function readConsent(
  store: KeyValueStore | undefined = defaultStore(),
): Consent | undefined {
  try {
    const value = store?.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Saves the visitor's choice. A blocked store just means they are asked again next time. */
export function saveConsent(
  value: Consent,
  store: KeyValueStore | undefined = defaultStore(),
): void {
  try {
    store?.setItem(CONSENT_KEY, value);
  } catch {
    // Storage is blocked: the choice lasts only for this visit.
  }
}

/** Which optional tools the visitor has allowed. Saving the game's own data is not on the list: it is necessary. */
export interface ConsentChoice {
  /** The Google tag (sets the `_ga` cookies). */
  google: boolean;
  /** GameAnalytics (no cookies; a small queue in local storage). */
  gameAnalytics: boolean;
  /** Better Stack's browser script and error reports. */
  monitoring: boolean;
}

export const ACCEPT_ALL: ConsentChoice = { google: true, gameAnalytics: true, monitoring: true };
export const REJECT_OPTIONAL: ConsentChoice = {
  google: false,
  gameAnalytics: false,
  monitoring: false,
};

const CHOICE_KEY = 'lc.cookie-choice';

/** The choice a single old yes or no stands for. */
export function choiceFromConsent(value: Consent): ConsentChoice {
  return value === 'granted' ? ACCEPT_ALL : REJECT_OPTIONAL;
}

/**
 * The visitor's saved per-tool choice, or undefined if they have not chosen (or storage is blocked).
 * A visitor who answered the older single yes or no keeps that answer for every tool.
 */
export function readChoice(
  store: KeyValueStore | undefined = defaultStore(),
): ConsentChoice | undefined {
  try {
    const raw = store?.getItem(CHOICE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConsentChoice>;
      return {
        google: parsed.google === true,
        gameAnalytics: parsed.gameAnalytics === true,
        monitoring: parsed.monitoring === true,
      };
    }
  } catch {
    // A damaged value counts as no choice.
  }
  const old = readConsent(store);
  return old ? choiceFromConsent(old) : undefined;
}

/** Saves the per-tool choice. A blocked store just means they are asked again next time. */
export function saveChoice(
  choice: ConsentChoice,
  store: KeyValueStore | undefined = defaultStore(),
): void {
  try {
    store?.setItem(CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // Storage is blocked: the choice lasts only for this visit.
  }
}

/** The hostname the page is on, or undefined when the window does not say (a test's bare one). */
function hostnameOf(win: TagWindow): string | undefined {
  const hostname = (win.location as { hostname?: unknown } | undefined)?.hostname;
  return typeof hostname === 'string' && hostname !== '' ? hostname : undefined;
}

/** A hostname and each of its parent domains, down to two labels (a cookie cannot be on a bare `au`). */
function cookieDomains(hostname: string): string[] {
  const labels = hostname.split('.');
  const parents = labels.slice(1, -1).map((_, i) => labels.slice(i + 1).join('.'));
  return [hostname, ...parents];
}

/**
 * Loads the Google tag, with its cookies kept on this hostname (by default they go on the parent
 * domain, where the rest of the site would share them) and its advertising features off. Safe to
 * call more than once.
 */
export function loadGoogleTag(
  id: string,
  doc: ScriptHost = document as unknown as ScriptHost,
  win: TagWindow = window as unknown as TagWindow,
): void {
  win[`ga-disable-${id}`] = false;
  if (doc.getElementById(SCRIPT_ID)) return;
  const layer = (win.dataLayer as unknown[] | undefined) ?? [];
  win.dataLayer = layer;
  win.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  const gtag = win.gtag as (...args: unknown[]) => void;
  gtag('js', new Date());
  const hostname = hostnameOf(win);
  gtag('config', id, {
    cookie_expires: COOKIE_SECONDS,
    ...(hostname === undefined ? {} : { cookie_domain: hostname }),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = doc.createElement('script');
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  doc.head.appendChild(script as never);
}

/**
 * Stops the tag from sending anything and removes the cookies it set. A cookie goes only when it is
 * expired on the domain it was set on, which the page cannot read, so each is expired with no domain,
 * on the hostname and on every parent domain (where versions up to 0.3.1 put them).
 */
export function stopGoogleTag(
  id: string,
  doc: ScriptHost = document as unknown as ScriptHost,
  win: TagWindow = window as unknown as TagWindow,
): void {
  win[`ga-disable-${id}`] = true;
  const hostname = hostnameOf(win);
  const domains = hostname === undefined ? [] : cookieDomains(hostname);
  const places = ['', ...domains.map((domain) => `; domain=${domain}`)];
  for (const part of doc.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    if (name && (name === '_ga' || name.startsWith('_ga_') || name === '_gid')) {
      for (const place of places) {
        doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${place}`;
      }
    }
  }
}

/** Applies a choice: loads the tag on `granted`, stops it on `denied`. */
export function applyConsent(
  value: Consent | undefined,
  id: string | undefined,
  doc?: ScriptHost,
  win?: TagWindow,
): void {
  if (!id) return;
  if (value === 'granted') loadGoogleTag(id, doc, win);
  else if (value === 'denied') stopGoogleTag(id, doc, win);
}

/**
 * Turns the game's events into Google tag events. There are only four event names (`lc_design`,
 * `lc_progression`, `lc_resource` and `lc_error`) with the details as parameters, so the property
 * stays far from Google's limit on distinct event names.
 */
export function createGoogleTagSink(
  win: TagWindow = window as unknown as TagWindow,
): TelemetrySink {
  return {
    send(event: TelemetryEvent) {
      const gtag = win.gtag as ((...args: unknown[]) => void) | undefined;
      if (!gtag) return;
      switch (event.kind) {
        case 'design':
          gtag('event', 'lc_design', { event_id: event.id, value: event.value });
          break;
        case 'progression':
          gtag('event', 'lc_progression', {
            status: event.status,
            path: event.path.join(':'),
            value: event.score,
          });
          break;
        case 'resource':
          gtag('event', 'lc_resource', {
            flow: event.flow,
            item_type: event.itemType,
            value: event.amount,
            currency: 'AUD',
          });
          break;
        case 'error':
          gtag('event', 'lc_error', { severity: event.severity, message: event.message });
          break;
      }
    },
  };
}
