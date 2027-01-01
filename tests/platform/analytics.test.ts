// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { describe, expect, it } from 'vitest';
import {
  analyticsId,
  applyConsent,
  loadGoogleTag,
  ACCEPT_ALL,
  readChoice,
  readConsent,
  REJECT_OPTIONAL,
  saveChoice,
  saveConsent,
  stopGoogleTag,
  type KeyValueStore,
  type ScriptHost,
  type TagWindow,
} from '../../src/platform/analytics';

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

function fakePage(cookie = ''): { doc: ScriptHost; win: TagWindow; scripts: { src: string }[] } {
  const scripts: { id: string; async: boolean; src: string }[] = [];
  const doc: ScriptHost = {
    getElementById: (id) => scripts.find((s) => s.id === id),
    createElement: () => ({ id: '', async: false, src: '' }),
    head: { appendChild: (node) => void scripts.push(node as never) },
    cookie,
  };
  return { doc, win: {}, scripts };
}

describe('the analytics ID', () => {
  it('is used only when it looks like a measurement ID', () => {
    expect(analyticsId('G-TEST1234AB')).toBe('G-TEST1234AB');
    expect(analyticsId(undefined)).toBeUndefined();
    expect(analyticsId('')).toBeUndefined();
    expect(analyticsId('G-1')).toBeUndefined();
    expect(analyticsId('"><script>alert(1)</script>')).toBeUndefined();
  });
});

describe('the saved per-tool choice', () => {
  it('is read back tool by tool, and a damaged value counts as not chosen', () => {
    const store = memoryStore();
    expect(readChoice(store)).toBeUndefined();
    const some = { google: false, gameAnalytics: true, monitoring: false };
    saveChoice(some, store);
    expect(readChoice(store)).toEqual(some);
    store.data.set('lc.cookie-choice', '{not json');
    expect(readChoice(store)).toBeUndefined();
  });

  it('carries an older yes or no over to every tool', () => {
    const store = memoryStore();
    saveConsent('granted', store);
    expect(readChoice(store)).toEqual(ACCEPT_ALL);
    saveConsent('denied', store);
    expect(readChoice(store)).toEqual(REJECT_OPTIONAL);
  });

  it('survives a blocked store', () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readChoice(broken)).toBeUndefined();
    expect(() => saveChoice(ACCEPT_ALL, broken)).not.toThrow();
  });
});

describe('the saved choice', () => {
  it('is read back, and anything else counts as not chosen', () => {
    const store = memoryStore();
    expect(readConsent(store)).toBeUndefined();
    saveConsent('granted', store);
    expect(readConsent(store)).toBe('granted');
    saveConsent('denied', store);
    expect(readConsent(store)).toBe('denied');
    store.data.set('lc.analytics-consent', 'maybe');
    expect(readConsent(store)).toBeUndefined();
  });

  it('survives blocked storage', () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readConsent(broken)).toBeUndefined();
    expect(() => saveConsent('granted', broken)).not.toThrow();
    expect(readConsent(undefined)).toBeUndefined();
  });
});

describe('loading and stopping the tag', () => {
  it('adds the Google script once, and only when asked', () => {
    const { doc, win, scripts } = fakePage();
    applyConsent(undefined, 'G-TEST1234AB', doc, win);
    applyConsent('denied', 'G-TEST1234AB', doc, win);
    expect(scripts).toHaveLength(0);
    loadGoogleTag('G-TEST1234AB', doc, win);
    loadGoogleTag('G-TEST1234AB', doc, win);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST1234AB');
    expect(win['ga-disable-G-TEST1234AB']).toBe(false);
    expect((win.dataLayer as unknown[]).length).toBe(2);
  });

  it('does nothing without an ID', () => {
    const { doc, win, scripts } = fakePage();
    applyConsent('granted', undefined, doc, win);
    expect(scripts).toHaveLength(0);
  });

  it('stops sending and clears the Google cookies when the choice is withdrawn', () => {
    const { doc, win } = fakePage('_ga=1; _ga_ABC=2; session=keep');
    const writes: string[] = [];
    Object.defineProperty(doc, 'cookie', {
      get: () => '_ga=1; _ga_ABC=2; session=keep',
      set: (v: string) => void writes.push(v),
    });
    stopGoogleTag('G-TEST1234AB', doc, win);
    expect(win['ga-disable-G-TEST1234AB']).toBe(true);
    expect(writes).toHaveLength(2);
    expect(writes.every((w) => w.startsWith('_ga'))).toBe(true);
  });

  it('keeps the cookies on this hostname for 13 months, with the advertising features off', () => {
    const { doc, win } = fakePage();
    win.location = { hostname: 'lc.nexxusdrako.test' };
    loadGoogleTag('G-TEST1234AB', doc, win);
    const calls = (win.dataLayer as ArrayLike<unknown>[]).map((args) => Array.from(args));
    expect(calls.find((c) => c[0] === 'config')).toEqual([
      'config',
      'G-TEST1234AB',
      {
        cookie_expires: 34_128_000,
        cookie_domain: 'lc.nexxusdrako.test',
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
    ]);
  });

  it('expires each Google cookie with no domain, on the hostname and on each parent domain', () => {
    const { doc, win } = fakePage();
    win.location = { hostname: 'lc.nexxusdrako.test' };
    const writes: string[] = [];
    Object.defineProperty(doc, 'cookie', {
      get: () => '_ga=1; _ga_ABC=2; _gid=3; session=keep; _gallery=keep; my_ga=keep',
      set: (v: string) => void writes.push(v),
    });
    stopGoogleTag('G-TEST1234AB', doc, win);
    const expired = writes.map((w) => {
      expect(w).toContain('expires=Thu, 01 Jan 1970 00:00:00 GMT');
      expect(w).toContain('path=/');
      return [w.split('=')[0], /domain=([^;]+)/.exec(w)?.[1]];
    });
    expect(expired).toEqual(
      ['_ga', '_ga_ABC', '_gid'].flatMap((name) => [
        [name, undefined],
        [name, 'lc.nexxusdrako.test'],
        [name, 'nexxusdrako.test'],
      ]),
    );
  });
});
