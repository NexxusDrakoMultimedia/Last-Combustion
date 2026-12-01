// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { expect, test, type Page } from '@playwright/test';
import messages from '../locales/en.json' with { type: 'json' };

/** Presses Continue until it is the button that runs the given step (it skips past the days and occasions between). */
async function continueTo(page: Page, label: string): Promise<void> {
  const primary = page.getByRole('button', {
    name: new RegExp(`^(${messages['calendar.continue']}|${label})$`),
  });
  for (let i = 0; i < 12; i++) {
    await expect(primary).toBeEnabled();
    if ((await primary.textContent())?.trim() === label) return;
    await primary.click();
  }
  throw new Error(`Never reached "${label}".`);
}

test('starts a career, runs a round, saves and reloads in the browser', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: messages['app.title'] })).toBeVisible();

  // The About screen on the title screen links to the maker's website and accounts.
  await page.locator('summary', { hasText: messages['about.title'] }).click();
  await expect(page.getByText(messages['about.describe1'])).toBeVisible();
  await expect(page.getByRole('link', { name: messages['about.link.kofi'] })).toHaveAttribute(
    'href',
    'https://ko-fi.com/nexxusdrako',
  );
  await expect(page.getByRole('link', { name: messages['about.link.website'] })).toHaveAttribute(
    'href',
    'https://nexxusdrako.au/',
  );
  // It carries NDM's Acknowledgement of Country and Queer by design statement.
  await expect(
    page.getByRole('heading', { name: messages['about.acknowledgement.title'] }),
  ).toBeVisible();
  await expect(page.getByText(messages['about.queer'])).toBeVisible();
  await expect(
    page.getByRole('img', { name: messages['about.acknowledgement.flag'] }),
  ).toBeVisible();
  await expect(page.getByRole('img', { name: messages['about.queer.flag'] })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Valentino Vecchietti' })).toHaveAttribute(
    'href',
    'https://en.wikipedia.org/wiki/Valentino_Vecchietti',
  );
  // And the AI usage disclosure, with its 0RWX badge and the pro user choice paragraph.
  await expect(page.getByRole('heading', { name: messages['about.ai.title'] })).toBeVisible();
  await expect(page.getByRole('img', { name: messages['about.ai.badge'] })).toBeVisible();
  await expect(page.getByText(messages['about.ai.choice'])).toBeVisible();
  await expect(page.getByRole('link', { name: 'Namtao Productions' })).toHaveAttribute(
    'href',
    'https://www.namtao.com/',
  );
  // Credits and the changelog are tabs of the same screen.
  await page.getByRole('tab', { name: messages['about.tab.credits'] }).click();
  await expect(page.getByRole('link', { name: 'lipis/flag-icons' })).toBeVisible();
  await page.getByRole('tab', { name: messages['about.tab.changelog'] }).click();
  await expect(page.getByRole('heading', { name: 'Changelog' })).toBeVisible();
  await page.getByRole('tab', { name: messages['about.tab.about'] }).click();

  await page.getByLabel(messages['newCareer.ownerName']).fill('Test Owner');
  await page.getByLabel(messages['newCareer.garageName']).fill('Test Garage Racing');
  await page
    .getByLabel(messages['newCareer.baseState'])
    .selectOption({ label: 'Western Australia' });
  await page.getByRole('button', { name: messages['newCareer.start'] }).click();

  await expect(page.getByText('Test Garage Racing').first()).toBeVisible();

  await page.locator('input[name="starter-car"]').nth(1).check();
  await page.locator('input[name="starter-driver"]').nth(2).check();
  await page.getByRole('button', { name: messages['starter.confirm'] }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.getByRole('button', { name: messages['rail.drivers'] }).click();
  await page.getByRole('button', { name: messages['drivers.negotiate'] }).first().click();
  await page.getByLabel(messages['drivers.salary']).fill('2000000');
  await page.getByRole('button', { name: messages['drivers.offer'] }).click();
  await expect(page.getByText(/has signed/)).toBeVisible();
  await page.getByRole('button', { name: messages['drivers.back'] }).click();
  await page.getByRole('button', { name: messages['drivers.seat'] }).click();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.garage'] }).click();
  await expect(page.getByRole('heading', { name: messages['entries.title'] })).toBeVisible();
  // Each car offers a full restoration, with its price; a brand-new car has nothing to restore.
  const restore = page.getByRole('button', { name: /^Fully restore/ }).first();
  await expect(restore).toBeVisible();
  await expect(restore).toBeDisabled();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.upgrades'] }).click();
  await expect(page.getByText('Road legality')).toBeVisible();
  await page.getByRole('button', { name: messages['upgrades.fit'] }).first().click();
  await expect(
    page.getByRole('button', { name: messages['upgrades.remove'] }).first(),
  ).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.staff'] }).click();
  await page.getByRole('button', { name: messages['staff.hire'] }).first().click();
  await page.getByRole('tab', { name: messages['executive.tab'] }).click();
  await expect(page.getByText(/executive roles? filled/)).toBeVisible();
  await page.getByRole('tab', { name: messages['staff.mechanicsTab'] }).click();
  await expect(
    page.getByRole('button', { name: new RegExp(messages['staff.fire'].split('{')[0]!) }),
  ).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.sponsors'] }).click();
  await page.getByRole('button', { name: messages['sponsors.negotiate'] }).first().click();
  await page.getByLabel(messages['sponsors.fee']).fill('1000');
  await page.getByRole('button', { name: messages['sponsors.ask'] }).click();
  await expect(page.getByText(/is now your title sponsor/)).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.market'] }).click();
  await page.getByRole('tab', { name: messages['dealer.heading'] }).click();
  await expect(page.getByRole('heading', { name: messages['dealer.newTitle'] })).toBeVisible();
  await page.getByRole('tab', { name: messages['auction.heading'] }).click();
  await expect(page.getByRole('heading', { name: messages['auction.openTitle'] })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: messages['rail.money'] }).click();
  await expect(page.getByText(messages['money.cash'], { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  // The calendar lists what is coming.
  await page.getByRole('button', { name: messages['rail.calendar'] }).click();
  await expect(page.getByRole('heading', { name: messages['calendar.upcoming'] })).toBeVisible();
  await page.keyboard.press('Escape');

  await continueTo(page, messages['hub.runPrelims']);
  await page.getByRole('button', { name: messages['hub.runPrelims'] }).click();
  await expect(page.getByText(/Round 1 prelims: \d+ set a time/)).toBeVisible();
  await continueTo(page, messages['hub.runFinal']);
  await page.getByRole('button', { name: messages['hub.runFinal'] }).click();
  await expect(page.getByText(/Round 1 final: \d+ finished/)).toBeVisible();
  await page.getByRole('button', { name: messages['rail.season'] }).click();
  await page.getByRole('tab', { name: messages['hub.table'] }).click();
  await expect(page.getByRole('table', { name: messages['tables.kind.drivers'] })).toBeVisible();
  await page.screenshot({});
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: messages['shell.menu'] }).click();
  // The in-game menu has it too.
  await expect(page.getByRole('link', { name: messages['about.link.discord'] })).toHaveAttribute(
    'href',
    'https://discord.gg/ek64RstbSX',
  );

  await page.getByRole('button', { name: messages['hub.save'] }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByText(messages['debug.saved'])).toBeVisible();

  // The save survives a page reload because it lives in IndexedDB.
  await page.reload();
  await page.getByRole('button', { name: messages['hub.load'] }).click();
  await expect(page.getByText('Test Garage Racing').first()).toBeVisible();
  await expect(page.getByText(/Year 2031/)).toBeVisible();
});
