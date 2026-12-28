import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { certifiedResults, parseTotals, resultSources } from '../../lib/certified-results.ts';

// Race pages name a winner only from a state certification with vote totals.
// These tests pin that rule, the reading of the stored totals, and the pages.

const json = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const { events } = json('content/election-night/official-updates.json');
const { house_races: house, senate_ratings: senate, governor_ratings: governors } = json('content/refresh/content-package.json');
const statewide = json('content/election-night/statewide-candidates.json');
const { results, withoutTotals } = certifiedResults(events, house, statewide);
const find = (office, key) => results.find((row) => row.office === office && row.key === key);
const skip = process.env.REQUIRE_STATIC_EXPORT !== '1' && !existsSync(new URL('../../out/index.html', import.meta.url));
const page = (path) => readFileSync(new URL(`../../out/${path}index.html`, import.meta.url), 'utf8').replaceAll('<!-- -->', '').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');

const event = (patch = {}, contest = {}) => ({
  id: 'IA-2026-11-24-sample', state: 'IA', kind: 'certification', status: 'Certified', authority: 'Board', summary: 'Certified.', caveats: [],
  dates: { published: null, effective: null, certified: '2026-11-24', printed: null, first_observed: null, last_checked: '2026-11-25T00:00:00Z' },
  sources: [{ url: 'https://example.gov/a.pdf', title: 'Certificate', publisher: 'State', version: null, sha256: null, checked_at: '2026-11-25' }],
  contests: [{ contest: 'U.S. House, Iowa District 1', coverage: 'House', race_path: '/house/ia-1/', coverage_path: '/house/', candidates: 'Ann Smith; Bob Jones', scope_kind: 'full_contest', scope: 'Full contest', before: null, after: 'Smith 1,200; Jones 1,100', change: null, ...contest }],
  ...patch,
});
const races = [{ district: 'IA-1', featured_candidates: [{ name: 'Ann Smith', party: 'D' }, { name: 'Bob Jones', party: 'R' }] }];
const read = (...list) => certifiedResults(list, races, { senate: {}, governors: {} });

test('stored totals are read in every recorded format', () => {
  const names = (after) => parseTotals(after).entries.map((row) => [row.name, row.party, row.votes, row.writeIn]);
  assert.deepEqual(names('Gray 99,906; Kinney 61,689; write-ins 1,031'), [['Gray', null, 99906, false], ['Kinney', null, 61689, false], ['Write-ins', null, 1031, true]]);
  assert.deepEqual(names('Jerry Carl 137,578, Clyde Jones 95,812, write-in 191').map((row) => row[0]), ['Jerry Carl', 'Clyde Jones', 'Write-ins']);
  assert.deepEqual(names('John “Johnny O” Olszewski, Jr. 189,855; Dave Wallace 101,464 (88,391-vote margin)').map((row) => row[0]), ['John “Johnny O” Olszewski, Jr.', 'Dave Wallace']);
  assert.deepEqual(names('Raymond Smith (D) 118,434 · Greg Murphy (R) 118,176'), [['Raymond Smith', 'D', 118434, false], ['Greg Murphy', 'R', 118176, false]]);
  assert.deepEqual(names('Mahesh (Max) Ganorkar (R) 68,019'), [['Mahesh (Max) Ganorkar', 'R', 68019, false]]);
  assert.deepEqual(names('Tracey Mann 152,521 (59.18%); Lauren Reinhold 98,159 (38.09%). Mann led by 54,362 votes.').map((row) => row[2]), [152521, 98159]);
  assert.deepEqual(names('McBride 243,687; write-ins (sum of three county sheets): Cooper 187; Walker 25').map((row) => row[3]), [false, true, true]);
  assert.equal(parseTotals('Mitchell Berman certified elected'), null);
  assert.equal(parseTotals(null), null);
});

test('a total that cannot be read, added up or matched stops the build', () => {
  assert.throws(() => parseTotals('Smith about 1,200 or so'), /Unreadable/);
  assert.throws(() => parseTotals('Smith 10; Jones 5; total 16'), /do not add up/);
  assert.throws(() => parseTotals('Smith (X) 10'), /Unknown party/);
  assert.throws(() => read(event({}, { after: 'Smith 1,200; Jones 1,100 (99-vote margin)' })), /stated margin/);
  assert.throws(() => read(event({}, { after: 'Smith 1,100; Jones 1,100' })), /no single certified leader/);
  assert.throws(() => read(event({}, { after: 'Ann Smith (R) 1,200; Bob Jones (D) 1,100' })), /in the race list/);
  assert.throws(() => read(event({}, { race_path: null, coverage_path: '/senate/' })), /statewide-candidates/);
  assert.throws(() => read(event({}, { scope: 'Statewide first-choice totals', after: 'Smith 1,200; Jones 1,100; write-ins 200' })), /without a majority/);
});

test('only a full-contest state certification or canvass names a winner', () => {
  assert.equal(read(event()).results[0].winner.name, 'Ann Smith');
  assert.equal(read(event()).results[0].winner.party, 'D');
  for (const kind of ['official_proclamation', 'corrected_tally', 'completed_recount', 'local_certification', 'withdrawn_certification']) assert.deepEqual(read(event({ kind })).results, [], kind);
  assert.deepEqual(read(event({}, { scope_kind: 'local_unit' })).results, []);
  const pending = read(event({}, { after: null }));
  assert.deepEqual([pending.results.length, pending.withoutTotals.length], [0, 1]);
});

test('a later certification replaces an earlier one, and a withdrawal removes it', () => {
  const later = event({ id: 'IA-2026-12-01-recount' }, { after: 'Jones 1,150; Smith 1,140' });
  assert.equal(read(later, event()).results[0].winner.name, 'Bob Jones');
  assert.equal(read(event(), event({ id: 'IA-2026-12-01-amended', kind: 'amended_certification' }, { after: null })).results[0].winner.name, 'Ann Smith');
  assert.deepEqual(read(event(), event({ id: 'IA-2026-12-01-withdrawn', kind: 'withdrawn_certification' })), { results: [], withoutTotals: [] });
});

test('the committed record gives the audited number of certified results', () => {
  const count = (office) => results.filter((row) => row.office === office).length;
  // A new certification raises these; a fall means results were lost.
  assert.ok(count('house') >= 203 && count('senate') >= 19 && count('governors') >= 20, `${count('house')}/${count('senate')}/${count('governors')}`);
  for (const row of results) {
    assert.ok(row.winner.party, `${row.office} ${row.key}: winner has a party`);
    assert.ok(['certification', 'amended_certification', 'official_canvass'].includes(row.event.kind));
  }
  assert.equal(new Set([...results, ...withoutTotals].map((row) => `${row.office}:${row.key}`)).size, results.length + withoutTotals.length);
});

test('hand-checked contests: close races, recounts, ranked choice and changed seats', () => {
  const expected = [['house', 'NC-3', 'Raymond Smith', 'D', 258], ['house', 'NC-5', 'Chuck Hubbard', 'D', 330], ['house', 'MN-1', 'Jake Johnson', 'D', 317],
    ['house', 'FL-27', 'Maria Elvira Salazar', 'R', 1086], ['house', 'SC-2', 'Joe Wilson', 'R', 2840], ['house', 'AK-AL', 'Nick Begich', 'R', 7368], ['house', 'WY-AL', 'Chuck Gray', 'R', 38217],
    ['senate', 'AK', 'Mary Peltola', 'D', 12561], ['senate', 'OH', 'Sherrod Brown', 'D', 248586], ['senate', 'NE', 'Pete Ricketts', 'R', 43660], ['governors', 'KS', 'Cindy Holscher', 'D', 11142], ['governors', 'MA', 'Maura Healey', 'D', 760648]];
  for (const [office, key, name, party, margin] of expected) {
    const row = find(office, key);
    assert.deepEqual([row.winner.name, row.winner.party, row.margin], [name, party, margin], `${office} ${key}`);
  }
  assert.match(find('house', 'AK-AL').countNote, /final ranked-choice round/);
});

test('each result cites documents for its own contest', () => {
  assert.deepEqual(resultSources(find('house', 'MS-3')).map((source) => source.title), ['Certification of Vote for United States House of Representatives, District Three', 'Official 2026 general election certified results index']);
  assert.equal(resultSources(find('senate', 'MS'))[0].title, 'Certification of Vote for United States Senate');
  for (const row of results) assert.ok(resultSources(row).length > 0 && resultSources(row).every((source) => source.url.startsWith('https://')), row.key);
});

test('built House pages answer first and never let a forecast stand in for a result', { skip }, () => {
  for (const race of house) {
    const html = page(`house/${race.district.toLowerCase()}/`);
    const result = find('house', race.district);
    const answer = html.indexOf('id="result"');
    assert.ok(answer > 0 && answer < html.indexOf('Research edition: October 20') && answer < html.indexOf('data-edition="2026-10-20"'), `${race.district}: result above the forecast`);
    const block = html.slice(answer, html.indexOf('</section>', answer));
    if (['LA-5', 'LA-6'].includes(race.district)) {
      assert.match(block, /data-result="official-proclamation"/, race.district);
      assert.match(block, /Separate certificates of election have not been verified/, race.district);
      assert.doesNotMatch(block, /November 3, 2026 result/);
    } else if (result) {
      assert.ok(block.includes(`${result.winner.name} (${result.winner.party}) won</h2>`), race.district);
      assert.ok(block.includes(`href="${resultSources(result)[0].url}"`), `${race.district}: state document linked`);
    } else {
      assert.match(block, /not on file here yet|No certified result on file here yet/, race.district);
      assert.doesNotMatch(block, /\bwon\b/, race.district);
    }
  }
});

test('built Senate, governor and House lists name every certified winner and no others', { skip }, () => {
  for (const [office, total] of [['house', house.length], ['senate', senate.length], ['governors', governors.length]]) {
    const html = page(`${office}/`);
    const list = html.slice(html.indexOf('id="certified-winners"'), html.indexOf('Before the election: archived ratings'));
    const rows = [...list.matchAll(/data-result-row="([^"]+)"/g)].map((match) => match[1]).sort();
    const expected = results.filter((row) => row.office === office).map((row) => row.key).sort();
    assert.deepEqual(rows, expected);
    assert.ok(list.includes(`${expected.length} of ${total}`), `${office} coverage stated`);
  }
});
