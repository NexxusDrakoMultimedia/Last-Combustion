// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

/** True unless the range stops somewhere in TypeScript 6, which is also true of a missing range. */
const allowsPast6 = (range = '') => !/^>=4\.\d+\.\d+ <6\.\d+\.\d+$/.test(range);

describe('the TypeScript 6 stopgap (docs/adr/0004)', () => {
  it('can tell a range that stops at 6 from one that does not', () => {
    expect(allowsPast6('>=4.8.4 <6.1.0')).toBe(false);
    for (const range of ['>=4.8.4 <7.2.0', '>=4.8.4 <6.1.0 || ~7.1.0', '>=7.1.0', undefined]) {
      expect(allowsPast6(range)).toBe(true);
    }
  });

  it('is still needed by typescript-eslint', () => {
    // typescript-estree is a dependency of typescript-eslint, so it is looked up from there.
    const fromRoot = createRequire(import.meta.url);
    const fromLinter = createRequire(fromRoot.resolve('typescript-eslint'));
    const file = fromLinter.resolve('@typescript-eslint/typescript-estree/package.json');
    const { peerDependencies } = JSON.parse(readFileSync(file, 'utf8')) as {
      peerDependencies?: { typescript?: string };
    };

    expect(
      allowsPast6(peerDependencies?.typescript),
      'typescript-eslint may now work without TypeScript 6: follow "To do" in docs/adr/0004-typescript-7-beside-typescript-6.md',
    ).toBe(false);
  });
});
