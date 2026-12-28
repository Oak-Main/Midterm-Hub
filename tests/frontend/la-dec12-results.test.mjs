import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const source = readFileSync(new URL('../../lib/la-dec12-results.ts', import.meta.url), 'utf8');

test('Louisiana Dec 12 results carry the proclaimed SOS counts, publication date and certification limitation', () => {
  assert.match(source, /official: true/);
  assert.match(source, /certification_verified: false/);
  assert.match(source, /published_at: '2026-12-28'/);
  for (const [name, votes] of [['"Gabe" Firment (REP)', 83500], ['Patricia "Pat" Moore (DEM)', 60719], ['Chauna Banks (DEM)', 62126], ['Blake Miguez (REP)', 80176]]) {
    assert.ok(source.includes(`{ name: '${name}', votes: ${votes} }`), name);
  }
  assert.doesNotMatch(source, /\b(winner|wins|elected|defeated)\b/i, 'no race calls');
});

const page = new URL('../../out/states/la/index.html', import.meta.url);
test('built Louisiana page shows the proclaimed counts with the publication date', { skip: existsSync(page) ? false : 'no static export' }, () => {
  const html = readFileSync(page, 'utf8');
  const block = html.slice(html.indexOf('id="louisiana-december-results"'), html.indexOf('</div>', html.indexOf('id="louisiana-december-results"'))).replaceAll('<!-- -->', '');
  assert.match(block, /Separate certificates of election have not been verified/);
  assert.match(block, /datetime="2026-12-28"/i);
  assert.match(block, /83,500.*58%.*60,719.*42%/s);
  assert.match(block, /62,126.*44%.*80,176.*56%/s);
  assert.doesNotMatch(block, /of \d+ precincts/);
});

const gaPage = new URL('../../out/states/ga/index.html', import.meta.url);
test('Louisiana FAQ links its runoff counts and Georgia keeps its guide-specific disclaimer', { skip: existsSync(page) && existsSync(gaPage) ? false : 'no static export' }, () => {
  const la = readFileSync(page, 'utf8').replaceAll('<!-- -->', '');
  assert.doesNotMatch(la, /does not publish vote counts/);
  assert.match(la, /href="#louisiana-december-results">the December 12 U\.S\. House runoff counts<\/a>, officially proclaimed by the Louisiana Secretary of State on December 28\. Separate certificates of election have not been verified\. It makes no independent race calls\./);
  assert.match(readFileSync(gaPage, 'utf8'), /This guide does not publish vote counts or call races\./);
});

for (const [district, totals] of [['la-5', ['83,500', '60,719']], ['la-6', ['62,126', '80,176']]]) {
  const racePage = new URL(`../../out/house/${district}/index.html`, import.meta.url);
  test(`${district} race page presents the December runoff, not a November certification`, { skip: existsSync(racePage) ? false : 'no static export' }, () => {
    const html = readFileSync(racePage, 'utf8').replaceAll('<!-- -->', '');
    assert.match(html, /data-result="official-proclamation"/);
    assert.match(html, /Separate certificates of election have not been verified/);
    assert.doesNotMatch(html, /data-result="certified"/);
    for (const total of totals) assert.ok(html.includes(total));
  });
}
