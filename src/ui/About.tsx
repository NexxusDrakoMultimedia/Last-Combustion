// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { useState, type ReactElement } from 'react';
import aboriginalFlag from '../../assets/values/aboriginal-flag.svg';
import prideFlag from '../../assets/values/intersex-inclusive-pride-flag.svg';
import aiBadge from '../../assets/0rwx/AI-X.png';
import changelog from '../../CHANGELOG.md?raw';
import credits from '../../CREDITS.md?raw';
import { t, tParts } from '../i18n';
import { APP_VERSION } from '../db/session';
import { siteLinks } from '../sim/worldgen/data';
import { dataTable, quiet } from './styles';
import { parseMarkdown, type Block, type Inline } from './markdown';

const link =
  'underline decoration-lc-line underline-offset-2 hover:decoration-lc-accent-ink focus-visible:outline-2 focus-visible:outline-lc-accent-ink';

function InlineText({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) => {
        switch (p.kind) {
          case 'link':
            return (
              <a key={i} className={link} href={p.url} target="_blank" rel="noopener noreferrer">
                {p.text}
              </a>
            );
          case 'strong':
            return <strong key={i}>{p.text}</strong>;
          case 'em':
            return <em key={i}>{p.text}</em>;
          case 'code':
            return (
              <code key={i} className="lc-num">
                {p.text}
              </code>
            );
          default:
            return <span key={i}>{p.text}</span>;
        }
      })}
    </>
  );
}

/** A Markdown document from the repository, shown as plain, readable text. */
function Document({ source }: { source: string }) {
  const blocks: Block[] = parseMarkdown(source);
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return b.level <= 1 ? (
              <h3 key={i} className="lc-display text-base">
                <InlineText parts={b.text} />
              </h3>
            ) : (
              <h4 key={i} className="lc-display text-sm text-lc-dim">
                <InlineText parts={b.text} />
              </h4>
            );
          case 'list':
            return (
              <ul key={i} className="list-disc space-y-1 pl-5">
                {b.items.map((item, j) => (
                  <li key={j}>
                    <InlineText parts={item} />
                  </li>
                ))}
              </ul>
            );
          case 'table':
            return (
              <div key={i} className="overflow-x-auto">
                <table className={dataTable}>
                  <thead className="lc-display text-xs text-lc-dim">
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col">
                          <InlineText parts={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-t border-lc-line align-top">
                        {row.map((cell, k) => (
                          <td key={k} className="py-1 pr-3">
                            <InlineText parts={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return (
              <p key={i}>
                <InlineText parts={b.text} />
              </p>
            );
        }
      })}
    </div>
  );
}

type Tab = 'about' | 'credits' | 'changelog';
const TABS: Tab[] = ['about', 'credits', 'changelog'];

/** A button-styled link to the game's GitHub issue form (bugs, feature requests and other feedback) in a new tab. */
export function FeedbackLink() {
  return (
    <a
      className={`${quiet} inline-block`}
      href={siteLinks.issues}
      target="_blank"
      rel="noopener noreferrer"
    >
      {t('shell.feedback')}
    </a>
  );
}

const STATEMENTS = [
  { id: 'acknowledgement', flag: aboriginalFlag, links: siteLinks.flags.acknowledgement },
  { id: 'queer', flag: prideFlag, links: siteLinks.flags.queer },
] as const;

/** A link that opens in a new tab, for a tag in a message read with `tParts`. */
function tagLink(tag: string, url: string) {
  return (text: string) => (
    <a key={tag} className={link} href={url} target="_blank" rel="noopener noreferrer">
      {text}
    </a>
  );
}

/** A message's parts as React children, with its plain strings wrapped so each part has a key. */
function asChildren(parts: Array<string | ReactElement>) {
  return parts.map((part, i) => (typeof part === 'string' ? <span key={i}>{part}</span> : part));
}

/**
 * NDM's Acknowledgement of Country, Queer by design statement and AI usage disclosure, word for
 * word from the design system's values. They sit side by side in that order (stacked on narrow screens) in body text on a solid panel,
 * drawn with the game's theme tokens so they follow whichever theme the player picked. Each has its
 * flag above it (the official artwork, 48px high, never tinted, with a 1px line edge drawn as an
 * outline so the artwork keeps its size and its dark stripes still show on a dark panel) and the
 * flag's credit line under it. The AI usage disclosure is the third column, its 0RWX badge (the
 * white artwork made for dark grounds) 48px high above it like the flags.
 */
export function Statements() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {STATEMENTS.map(({ id, flag, links }) => (
        <section
          key={id}
          aria-labelledby={`about-${id}`}
          className="space-y-2 rounded-sm border border-lc-line bg-lc-panel p-3"
        >
          <h3 id={`about-${id}`} className="lc-display text-sm text-lc-dim">
            {t(`about.${id}.title`)}
          </h3>
          <figure className="space-y-1">
            <img
              src={flag}
              alt={t(`about.${id}.flag`)}
              className="h-12 w-auto outline outline-lc-line"
            />
            <figcaption className="text-xs text-lc-dim">
              {asChildren(
                tParts<ReactElement>(
                  `about.${id}.credit`,
                  Object.fromEntries(
                    Object.entries(links).map(([tag, url]) => [tag, tagLink(tag, url)]),
                  ),
                ),
              )}
            </figcaption>
          </figure>
          <p>{t(`about.${id}`)}</p>
        </section>
      ))}
      <section
        aria-labelledby="about-ai"
        className="space-y-2 rounded-sm border border-lc-line bg-lc-panel p-3"
      >
        <h3 id="about-ai" className="lc-display text-sm text-lc-dim">
          {t('about.ai.title')}
        </h3>
        <figure className="space-y-1">
          <img src={aiBadge} alt={t('about.ai.badge')} className="h-12 w-auto" />
          <figcaption className="text-xs text-lc-dim">
            {asChildren(
              tParts<ReactElement>(
                'about.ai.credit',
                Object.fromEntries(
                  Object.entries(siteLinks.ai).map(([tag, url]) => [tag, tagLink(tag, url)]),
                ),
              ),
            )}
          </figcaption>
        </figure>
        <p>
          {asChildren(
            tParts<ReactElement>('about.ai', {
              framework: tagLink('framework', siteLinks.ai.framework),
              level: (text) => <strong key="level">{text}</strong>,
            }),
          )}
        </p>
        <p>{t('about.ai.choice')}</p>
      </section>
    </div>
  );
}

/** The About screen: what the game is, who made it and where to find them, the credits, and the changelog. */
export function About() {
  const [tab, setTab] = useState<Tab>('about');
  return (
    <div className="space-y-4 text-sm">
      <div
        role="tablist"
        aria-label={t('about.title')}
        className="flex gap-1 border-b border-lc-line"
      >
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`about-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="about-panel"
            className={`lc-display px-3 py-2 text-xs ${
              tab === id ? 'border-b-2 border-lc-accent-ink text-lc-text' : 'text-lc-dim'
            }`}
            onClick={() => setTab(id)}
          >
            {t(`about.tab.${id}` as never)}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="about-panel"
        aria-labelledby={`about-tab-${tab}`}
        className="space-y-4"
      >
        {tab === 'about' && (
          <>
            <p className="lc-display text-lg">{t('app.title')}</p>
            <p className="text-lc-dim">{t('app.tagline')}</p>
            <p className="font-medium">{t('about.describe0')}</p>
            <p>{t('about.describe1')}</p>
            <p>{t('about.describe2')}</p>
            <p>{t('about.describe3')}</p>
            <p className="lc-num">{t('about.version', { version: APP_VERSION })}</p>
            <p className="text-lc-dim">{t('about.fiction')}</p>
            <p>{t('about.maker')}</p>
            <section className="space-y-2">
              <h3 className="lc-display text-sm text-lc-dim">{t('about.findUs')}</h3>
              <ul className="space-y-1">
                {siteLinks.links.map((l) => (
                  <li key={l.id}>
                    <a className={link} href={l.url} target="_blank" rel="noopener noreferrer">
                      {t(`about.link.${l.id}` as never)}
                    </a>{' '}
                    <span className="text-lc-dim">{t(`about.link.${l.id}.note` as never)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <Statements />
            <section className="space-y-2">
              <h3 className="lc-display text-sm text-lc-dim">{t('about.source')}</h3>
              <p>
                {t('about.licence')}{' '}
                <a
                  className={link}
                  href={siteLinks.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('about.sourceLink')}
                </a>
              </p>
              <p>
                {t('about.feedback')} <FeedbackLink />
              </p>
              <p className="text-lc-dim">{t('about.trademark')}</p>
            </section>
          </>
        )}
        {tab === 'credits' && (
          <>
            <p>{t('about.creditsIntro')}</p>
            <Document source={credits} />
          </>
        )}
        {tab === 'changelog' && <Document source={changelog} />}
      </div>
    </div>
  );
}
