// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { loadSql } from '../../src/db/sql';
import { t } from '../../src/i18n';
import { createMemoryPlatform } from '../../src/platform/memory';
import { addSink, clearSinks, type TelemetryEvent } from '../../src/platform/telemetry';
import { useCareerStore } from '../../src/state/career.store';
import { setServices } from '../../src/state/services';
import { Shell } from '../../src/ui/shell/Shell';

afterEach(() => {
  cleanup();
  clearSinks();
});

describe('the tabs that report being opened', () => {
  it('reports the Operations, Ownership and Game tabs', async () => {
    setServices({ loadSql: () => loadSql(), platform: createMemoryPlatform() });
    await useCareerStore.getState().createTestCareer();
    const seen: TelemetryEvent[] = [];
    addSink({ send: (e) => void seen.push(e) });
    render(createElement(Shell));
    const click = (name: string) => fireEvent.click(screen.getAllByRole('button', { name })[0]!);
    const tab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));

    click(t('rail.operations'));
    tab(t('operations.facilitiesTab'));
    click(t('rail.ownership'));
    tab(t('ownership.tab.investments'));
    click(t('rail.game'));
    tab(t('game.tab.world'));

    expect(
      seen.flatMap((e) => (e.kind === 'design' && e.id.startsWith('Panel:Tab:') ? [e.id] : [])),
    ).toEqual([
      'Panel:Tab:operations:facilities',
      'Panel:Tab:ownership:investments',
      'Panel:Tab:game:world',
    ]);
  }, 120_000);
});
