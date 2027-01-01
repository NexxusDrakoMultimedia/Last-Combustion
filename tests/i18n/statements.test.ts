// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { describe, expect, it } from 'vitest';
import { t, tParts } from '../../src/i18n';
import { siteLinks } from '../../src/sim/worldgen/data';

describe('the statements on the About screen', () => {
  it('keep the Acknowledgement of Country to the design system’s long form', () => {
    expect(t('about.acknowledgement.title')).toBe('Acknowledgement of Country');
    const text = t('about.acknowledgement');
    for (const phrase of [
      'stolen lands of the Jagera and Turrbal peoples',
      'what is now called Brisbane',
      'Sovereignty was never ceded.',
      'always was, and always will be, Aboriginal land',
      'Jagera and Turrbal Elders past and present',
      'Aboriginal and Torres Strait Islander peoples',
      'Australian South Sea Islander peoples',
      'land back, treaty and truth-telling',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text).not.toMatch(/welcome to country/i);
  });

  it('credit each flag with a link for every tag in its credit line', () => {
    for (const id of ['acknowledgement', 'queer'] as const) {
      const links = siteLinks.flags[id];
      const parts = tParts(`about.${id}.credit`, {
        designer: (text) => ({ tag: 'designer', text }),
        source: (text) => ({ tag: 'source', text }),
        licence: (text) => ({ tag: 'licence', text }),
      });
      const tags = parts.filter((p) => typeof p !== 'string').map((p) => p.tag);
      expect(tags.sort()).toEqual(Object.keys(links).sort());
      for (const url of Object.values(links)) expect(new URL(url).protocol).toBe('https:');
    }
    const text = (id: 'acknowledgement' | 'queer') =>
      tParts(`about.${id}.credit`, {
        designer: (s) => s,
        source: (s) => s,
        licence: (s) => s,
      }).join('');
    expect(text('acknowledgement')).toBe(
      'Australian Aboriginal flag designed by Harold Thomas. Vector by Trisreed via Wikimedia Commons, copyrighted free use.',
    );
    expect(text('queer')).toBe(
      'Intersex-Inclusive Progress Pride flag designed by Valentino Vecchietti. Vector by Nikki via Wikimedia Commons, CC0.',
    );
  });

  it('keep the Queer by design statement whole', () => {
    expect(t('about.queer.title')).toBe('Queer by design');
    const text = t('about.queer');
    expect(text).toContain('queer-run and queer-made');
    expect(text).toContain('actively backed. Not tolerated, backed.');
    expect(text).toContain('no warnings and no debate');
    expect(text).toMatch(/Trans rights are human rights\.$/);
  });

  it('keep the AI usage disclosure to the design system’s long form', () => {
    expect(t('about.ai.title')).toBe('AI usage disclosure');
    const parts = tParts('about.ai', {
      framework: (text) => ({ tag: 'framework', text }),
      level: (text) => ({ tag: 'level', text }),
    });
    expect(parts.filter((p) => typeof p !== 'string')).toEqual([
      { tag: 'framework', text: '0RWX' },
      { tag: 'level', text: 'EXECUTE (AI:X)' },
    ]);
    expect(new URL(siteLinks.ai.framework).href).toBe('https://0rwx.com/');
    // The badge's credit line links every tag it has, and reads as the design system gives it.
    const credit = tParts('about.ai.credit', {
      framework: (text) => ({ tag: 'framework', text }),
      maker: (text) => ({ tag: 'maker', text }),
      licence: (text) => ({ tag: 'licence', text }),
    });
    const creditTags = credit.filter((p) => typeof p !== 'string').map((p) => p.tag);
    expect(creditTags.sort()).toEqual(Object.keys(siteLinks.ai).sort());
    for (const url of Object.values(siteLinks.ai)) expect(new URL(url).protocol).toBe('https:');
    expect(
      tParts('about.ai.credit', { framework: (s) => s, maker: (s) => s, licence: (s) => s }).join(
        '',
      ),
    ).toBe('0RWX badge by Namtao Productions, CC0.');
    const text = tParts('about.ai', { framework: (s) => s, level: (s) => s }).join('');
    expect(text).toContain('framework at level EXECUTE (AI:X), which 0RWX calls AI made.');
    expect(text).toContain('Claude, by Anthropic');
    // The pro user choice paragraph is kept whole, its last two lines included.
    expect(t('about.ai.choice')).toBe(
      "I'm not anti-AI, and I'm not pro-AI either. I'm pro choice: you get to decide what you're comfortable with, and this disclosure is here to help you do that. If generative AI really isn't your thing, that's fair, and this project probably isn't for you. And if you're bringing far-right politics along, this isn't the place for you either.",
    );
  });
});
