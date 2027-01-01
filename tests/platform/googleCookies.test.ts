// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
// @vitest-environment jsdom
// @vitest-environment-options { "url": "https://lc.nexxusdrako.test/" }
import { expect, it } from 'vitest';
import { stopGoogleTag } from '../../src/platform/analytics';

// A real cookie jar on a subdomain: it applies the browser's own rules for which domain a cookie is on.
it('withdrawing consent removes the Google cookies from the hostname and the parent domain', () => {
  for (const domain of ['lc.nexxusdrako.test', 'nexxusdrako.test']) {
    for (const name of ['_ga', '_ga_TEST1234', '_gid']) {
      document.cookie = `${name}=1; path=/; max-age=1000; domain=${domain}`;
    }
  }
  document.cookie = 'session=keep; path=/; domain=nexxusdrako.test';
  document.cookie = '_gallery=keep; path=/';
  expect(document.cookie.split('; ')).toHaveLength(8);
  stopGoogleTag('G-TEST1234');
  expect(document.cookie.split('; ').sort()).toEqual(['_gallery=keep', 'session=keep']);
});
