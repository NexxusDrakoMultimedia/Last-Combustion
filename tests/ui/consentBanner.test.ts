// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '../../src/i18n';
import {
  ACCEPT_ALL,
  readChoice,
  REJECT_OPTIONAL,
  saveChoice,
  type ConsentChoice,
} from '../../src/platform/analytics';
import { resetErrorTracking } from '../../src/platform/errortracking';
import { resetGameAnalytics } from '../../src/platform/gameanalytics';
import { clearSinks } from '../../src/platform/telemetry';
import { ConsentBanner } from '../../src/ui/ConsentBanner';

// The two SDKs are the outside world: what matters is whether the popup starts them.
const sdk = vi.hoisted(() => ({ gameAnalytics: vi.fn(), sentry: vi.fn() }));
// The same shape as the browser bundle, which has no top-level `GameAnalytics`.
vi.mock('gameanalytics', () => ({
  gameanalytics: {
    GameAnalytics: {
      configureBuild: () => undefined,
      configureAvailableResourceCurrencies: () => undefined,
      configureAvailableResourceItemTypes: () => undefined,
      initialize: sdk.gameAnalytics,
    },
    state: { GAState: { setEnabledEventSubmission: () => undefined } },
  },
}));
vi.mock('@sentry/react', () => ({ init: sdk.sentry, close: () => Promise.resolve(true) }));

const TOOLS = ['google', 'gameAnalytics', 'monitoring'] as const;
type Tool = (typeof TOOLS)[number];

beforeEach(() => {
  vi.stubEnv('VITE_GTAG_ID', 'G-TEST1234');
  vi.stubEnv('VITE_GA_GAME_KEY', 'a'.repeat(32));
  vi.stubEnv('VITE_GA_SECRET_KEY', 'b'.repeat(40));
  vi.stubEnv('VITE_BETTERSTACK_TOKEN', 'DUMMYTOKENDUMMYTOKEN');
  vi.stubEnv('VITE_SENTRY_DSN', 'https://dummykey@errors.invalid/1');
});

afterEach(() => {
  cleanup();
  clearSinks();
  resetGameAnalytics();
  resetErrorTracking();
  sdk.gameAnalytics.mockClear();
  sdk.sentry.mockClear();
  localStorage.clear();
  document.head.replaceChildren();
  vi.unstubAllEnvs();
});

const show = () => void render(createElement(ConsentBanner));
const box = (tool: Tool | 'necessary') =>
  screen.getByRole<HTMLInputElement>('checkbox', {
    name: new RegExp(`^${t(`consent.${tool}.title`)} `),
  });
/** Ticks a tool as a visitor would: a locked box cannot be ticked, though jsdom would allow it. */
const tick = (tool: Tool) => {
  expect(box(tool).disabled).toBe(false);
  fireEvent.click(box(tool));
  expect(box(tool).checked).toBe(true);
};
const press = (key: 'acceptAll' | 'saveChoices' | 'rejectOptional' | 'accept' | 'cancel') =>
  fireEvent.click(screen.getByRole('button', { name: t(`consent.${key}`) }));

/** Which tools have started, once the chunks they load have had time to arrive. */
async function started(): Promise<ConsentChoice> {
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  const betterStack = document.getElementById('lc-betterstack') !== null;
  // Better Stack is one choice with two parts, which start together.
  expect(sdk.sentry.mock.calls.length > 0).toBe(betterStack);
  return {
    google: document.getElementById('lc-google-tag') !== null,
    gameAnalytics: sdk.gameAnalytics.mock.calls.length > 0,
    monitoring: betterStack,
  };
}

describe('the cookie settings on a first visit', () => {
  it('unlocks the optional tools, unticked, and keeps the necessary item ticked and locked', () => {
    show();
    for (const tool of TOOLS) {
      expect(box(tool).disabled).toBe(false);
      expect(box(tool).checked).toBe(false);
    }
    expect(box('necessary').disabled).toBe(true);
    expect(box('necessary').checked).toBe(true);
  });

  it('loads and saves nothing when boxes are only ticked', async () => {
    show();
    for (const tool of TOOLS) tick(tool);
    expect(await started()).toEqual(REJECT_OPTIONAL);
    expect(localStorage).toHaveLength(0);
    expect(screen.queryByRole('dialog')).not.toBeNull();
  });

  it.each(TOOLS)('Save My Choices with only %s ticked saves and starts only it', async (tool) => {
    show();
    tick(tool);
    press('saveChoices');
    const only = { ...REJECT_OPTIONAL, [tool]: true };
    expect(readChoice()).toEqual(only);
    expect(await started()).toEqual(only);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Save My Choices with nothing ticked saves a rejection and starts nothing', async () => {
    show();
    press('saveChoices');
    expect(readChoice()).toEqual(REJECT_OPTIONAL);
    expect(await started()).toEqual(REJECT_OPTIONAL);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Accept All starts every tool, whatever is ticked', async () => {
    show();
    tick('google');
    press('acceptAll');
    expect(readChoice()).toEqual(ACCEPT_ALL);
    expect(await started()).toEqual(ACCEPT_ALL);
  });

  it('Reject Non-Essential starts nothing, whatever is ticked', async () => {
    show();
    for (const tool of TOOLS) tick(tool);
    press('rejectOptional');
    expect(readChoice()).toEqual(REJECT_OPTIONAL);
    expect(await started()).toEqual(REJECT_OPTIONAL);
  });

  it('gives Accept All and Reject Non-Essential the same style', () => {
    show();
    const style = (key: 'acceptAll' | 'rejectOptional') =>
      screen.getByRole('button', { name: t(`consent.${key}`) }).className;
    expect(style('rejectOptional')).toBe(style('acceptAll'));
  });

  it('is not closed by Escape', () => {
    show();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeNull();
    expect(readChoice()).toBeUndefined();
  });
});

describe('the cookie settings after a choice', () => {
  const saved: ConsentChoice = { google: false, gameAnalytics: true, monitoring: false };

  it('keeps the saved choice and does not open by itself', async () => {
    saveChoice(saved);
    show();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await started()).toEqual(saved);
    expect(readChoice()).toEqual(saved);
  });

  it('reopens with the saved ticks and with Accept and Cancel only', () => {
    saveChoice(saved);
    show();
    fireEvent.click(screen.getByRole('button', { name: t('consent.settings') }));
    for (const tool of TOOLS) expect(box(tool).checked).toBe(saved[tool]);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      t('consent.accept'),
      t('consent.cancel'),
    ]);
  });

  it('Cancel and Escape drop unsaved ticks', () => {
    saveChoice(saved);
    show();
    for (const close of [
      () => press('cancel'),
      () => fireEvent.keyDown(document, { key: 'Escape' }),
    ]) {
      fireEvent.click(screen.getByRole('button', { name: t('consent.settings') }));
      expect(box('google').checked).toBe(false);
      tick('google');
      close();
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(readChoice()).toEqual(saved);
    }
  });
});
