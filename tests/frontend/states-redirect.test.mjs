import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

// midtermwatch.com used to sit behind a Cloudflare Worker that 308-redirected
// /states/XX (any letter case) to /states/xx/. Serving straight from Vercel, the
// same redirect lives in vercel.json. These tests guard it.
const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const redirects = (config.redirects ?? []).filter(r => r.source.startsWith('/states/'));

// vercel.json sources use path-to-regexp; `{/}?` is an optional trailing slash.
const toRegExp = source => new RegExp(`^${source.replace('{/}?', '/?')}$`);
const resolve = path => {
  const hit = redirects.find(r => toRegExp(r.source).test(path));
  return hit ? { status: hit.permanent ? 308 : 307, location: hit.destination } : null;
};

const CODES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

test('every jurisdiction (50 states + DC) redirects each non-lowercase variant to its own page', () => {
  assert.equal(CODES.length, 51);
  assert.equal(redirects.length, 51);
  for (const code of CODES) {
    const lower = code.toLowerCase();
    for (const variant of [code, code[0] + code[1].toLowerCase(), code[0].toLowerCase() + code[1]]) {
      for (const path of [`/states/${variant}`, `/states/${variant}/`]) {
        assert.deepEqual(resolve(path), { status: 308, location: `/states/${lower}/` }, path);
      }
    }
    assert.equal(resolve(`/states/${lower}/`), null, lower);
  }
});

test('uppercase and mixed-case state paths 308 to the lowercase page', () => {
  assert.deepEqual(resolve('/states/CA'), { status: 308, location: '/states/ca/' });
  assert.deepEqual(resolve('/states/CA/'), { status: 308, location: '/states/ca/' });
  assert.deepEqual(resolve('/states/Ny/'), { status: 308, location: '/states/ny/' });
  assert.deepEqual(resolve('/states/dC'), { status: 308, location: '/states/dc/' });
});

test('lowercase state paths are never redirected (no loop)', () => {
  for (const path of ['/states/ca/', '/states/ca', '/states/dc/', '/states/', '/states/cal/']) {
    assert.equal(resolve(path), null, path);
  }
});
