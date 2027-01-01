// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('module names', () => {
  // Windows and macOS ignore letter case, so `./Flag` can load `flag.ts` instead of `Flag.tsx`.
  // CI runs on Linux, which would not notice.
  it('do not differ only in letter case', () => {
    const modules = execFileSync('git', ['ls-files', 'src', 'tests', 'e2e'], { encoding: 'utf8' })
      .split('\n')
      .filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.d.ts'))
      .map((f) => f.replace(/\.tsx?$/, '').toLowerCase());
    expect(modules.filter((name, i) => modules.indexOf(name) !== i)).toEqual([]);
  });
});
