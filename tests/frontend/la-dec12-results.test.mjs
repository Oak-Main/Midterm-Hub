import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const source = readFileSync(new URL('../../lib/la-dec12-results.ts', import.meta.url), 'utf8');

test('Louisiana Dec 12 results carry the SOS counts, unofficial status and read time', () => {
  assert.match(source, /official: false/);
  assert.match(source, /read_at: '2026-12-13T13:38:00-06:00'/);
  for (const [name, votes] of [['"Gabe" Firment (REP)', 83499], ['Patricia "Pat" Moore (DEM)', 60718], ['Chauna Banks (DEM)', 62091], ['Blake Miguez (REP)', 80132]]) {
    assert.ok(source.includes(`{ name: '${name}', votes: ${votes} }`), name);
  }
  assert.doesNotMatch(source, /\b(winner|wins|elected|defeated)\b/i, 'no race calls');
});

const page = new URL('../../out/states/la/index.html', import.meta.url);
test('built Louisiana page shows the unofficial counts with the read time', { skip: existsSync(page) ? false : 'no static export' }, () => {
  const html = readFileSync(page, 'utf8');
  const block = html.slice(html.indexOf('id="louisiana-december-results"'), html.indexOf('</div>', html.indexOf('id="louisiana-december-results"'))).replaceAll('<!-- -->', '');
  assert.match(block, /unofficial, not certified/);
  assert.match(block, /datetime="2026-12-13T13:38:00-06:00"/i);
  assert.match(block, /83,499.*58%.*60,718.*42%/s);
  assert.match(block, /62,091.*44%.*80,132.*56%/s);
  assert.match(block, /791 of 791 precincts/);
  assert.match(block, /541 of 541 precincts/);
});

const gaPage = new URL('../../out/states/ga/index.html', import.meta.url);
test('Louisiana FAQ links its runoff counts and Georgia keeps its guide-specific disclaimer', { skip: existsSync(page) && existsSync(gaPage) ? false : 'no static export' }, () => {
  const la = readFileSync(page, 'utf8').replaceAll('<!-- -->', '');
  assert.doesNotMatch(la, /does not publish vote counts/);
  assert.match(la, /href="#louisiana-december-results">the December 12 U\.S\. House runoff counts<\/a>, unofficial, as the Louisiana Secretary of State reports them\. It calls no races\./);
  assert.match(readFileSync(gaPage, 'utf8'), /This guide does not publish vote counts or call races\./);
});
