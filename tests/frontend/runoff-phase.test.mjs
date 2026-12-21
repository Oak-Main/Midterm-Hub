import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { decodeIcs, icsHasCurrentRunoffEvent } from '../../lib/runoff-calendar.mjs';
import { activeRunoffs, runoffPhase, runoffRegistrationText, runoffStatusLine, sortRunoffs } from '../../lib/runoff-registration.mjs';

const readJson = path => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const runoffs = readJson('content/refresh/content-package.json').conditional_runoffs;
const register = readJson('content/refresh/source-register.json');
const runoff = state => runoffs.find(row => row.state === state);
const states = list => list.map(row => row.state);

test('Louisiana phases: online registration to Nov 21, early voting from Nov 28, closed Sunday Nov 29', () => {
  const la = runoff('LA');
  const expected = {
    '2026-11-20': 'registration_open', '2026-11-21': 'registration_open', '2026-11-22': 'registration_closed',
    '2026-11-28': 'voting_open', '2026-11-29': 'no_voting_today', '2026-11-30': 'voting_open',
    '2026-12-06': 'no_voting_today', '2026-12-12': 'runoff_day', '2026-12-13': 'past',
  };
  for (const [today, phase] of Object.entries(expected)) assert.equal(runoffPhase(la, today), phase, today);
});

test('Mississippi and Georgia: registration closed Nov 15, runoff day Dec 1, past Dec 2', () => {
  for (const state of ['MS', 'GA']) {
    assert.equal(runoffPhase(runoff(state), '2026-11-15'), 'registration_closed', state);
    assert.equal(runoffPhase(runoff(state), '2026-12-01'), 'runoff_day', state);
    assert.equal(runoffPhase(runoff(state), '2026-12-02'), 'past', state);
  }
  // Mississippi's calendar gives no first day for in-person absentee voting, so the
  // desk never claims a voting window is open there; Georgia's opens by Nov 23.
  assert.equal(runoffPhase(runoff('MS'), '2026-11-28'), 'registration_closed');
  assert.equal(runoffPhase(runoff('MS'), '2026-11-29'), 'no_voting_today');
  assert.equal(runoffPhase(runoff('GA'), '2026-11-23'), 'voting_open');
  assert.equal(runoffPhase(runoff('GA'), '2026-11-28'), 'no_voting_today');
});

test('status lines state routes and windows without asserting a contested date', () => {
  assert.equal(runoffStatusLine(runoff('LA'), '2026-11-15'), 'Online registration open through Nov 21 (GeauxVote). Mail and in-person registration closed Nov 12.');
  assert.match(runoffStatusLine(runoff('LA'), '2026-11-21'), /^Online registration closes today, Nov 21 \(GeauxVote\)\./);
  assert.equal(runoffStatusLine(runoff('GA'), '2026-11-15'), 'Registration for this runoff has closed.');
  assert.equal(runoffStatusLine(runoff('MS'), '2026-11-15'), 'Registration for this runoff has closed. In-person absentee voting ends at noon Saturday, Nov 28.');
  assert.equal(runoffStatusLine(runoff('LA'), '2026-11-22'), 'Registration for this runoff has closed. Early voting starts Saturday, Nov 28.');
  assert.equal(runoffStatusLine(runoff('LA'), '2026-11-28'), 'Registration has closed. Early voting runs through Saturday, Dec 5, 8:30 a.m.–6 p.m.; no early voting Sunday, Nov 29.');
  assert.equal(runoffStatusLine(runoff('LA'), '2026-11-29'), 'No early voting today (Sunday, Nov 29). It resumes Monday, Nov 30 and runs through Saturday, Dec 5.');
  assert.equal(runoffStatusLine(runoff('LA'), '2026-11-30'), 'Registration has closed. Early voting runs through Saturday, Dec 5, 8:30 a.m.–6 p.m.');
  // Georgia keeps the November 2 correction: neither official last day is asserted.
  for (const today of ['2026-11-23', '2026-11-26', '2026-11-27']) {
    assert.match(runoffStatusLine(runoff('GA'), today), /official sources list Nov 25 or Nov 27 as the last day/, today);
  }
  assert.match(runoffStatusLine(runoff('MS'), '2026-12-01'), /where a contest requires one/);
  assert.match(runoffStatusLine(runoff('LA'), '2026-12-12'), /^Election day is today\. Polling hours: 7 a\.m\.–8 p\.m\./);
  assert.equal(runoffStatusLine(runoff('LA'), '2026-12-13'), null);
});

test('no date on the static first paint: registration text, no phase', () => {
  for (const row of runoffs) assert.equal(runoffStatusLine(row, null), runoffRegistrationText(row), row.state);
});

test('Louisiana leads while its registration is open; the static order matches, so cards do not reorder', () => {
  for (const today of ['2026-11-15', '2026-11-20', '2026-11-21']) assert.equal(sortRunoffs(runoffs, today)[0].state, 'LA', today);
  assert.deepEqual(states(sortRunoffs(runoffs, null)), states(sortRunoffs(runoffs, '2026-11-15')));
  assert.deepEqual(states(sortRunoffs(runoffs, '2026-11-22')), ['GA', 'MS', 'LA'], 'nearest deadline first once LA registration closes');
});

test('after December 12 the desk is empty, so the hero falls back to the post-election masthead', () => {
  assert.deepEqual(states(activeRunoffs(runoffs, '2026-12-02')), ['LA']);
  assert.deepEqual(activeRunoffs(runoffs, '2026-12-12').length, 1);
  assert.deepEqual(activeRunoffs(runoffs, '2026-12-13'), []);
  assert.equal(activeRunoffs(runoffs, null).length, 3);
  // UntilRunoffsEnd switches the hero text on the same boundary: the day after the last runoff.
  const last = runoffs.map(row => row.date).sort().at(-1);
  for (const today of ['2026-11-15', '2026-12-12', '2026-12-13', '2027-01-04']) assert.equal(activeRunoffs(runoffs, today).length === 0, today > last, today);
});

test('desk facts cite dated register entries; earlier check dates are not overwritten', () => {
  const byId = new Map(register.map(row => [row.id, row]));
  assert.equal(byId.size, register.length, 'source IDs are unique');
  for (const row of runoffs) {
    for (const id of [...row.desk_source_ids, ...row.authority_source_ids, ...row.voting_window.source_ids, ...(row.contests ?? []).flatMap(contest => contest.source_ids)]) {
      assert.ok(byId.get(id)?.url && /^\d{4}-\d{2}-\d{2}$/.test(byId.get(id).retrieved_on), `${row.state} ${id}`);
    }
  }
  for (const id of ['LA-DATES-20261115', 'LA-LINCOLN-20261115', 'LA-STTAMMANY-20261115', 'LA-CANDIDATES-20261115', 'MS-CALENDAR-20261115', 'MS-CALENDAR-SUMMARY-20261115']) {
    assert.equal(byId.get(id).retrieved_on, '2026-11-15', id);
  }
  assert.equal(byId.get('LA-DATES').retrieved_on, '2026-10-20');
  assert.equal(byId.get('MS-CALENDAR').retrieved_on, '2026-10-20');
  assert.equal(byId.get('GA-SOS-2026-RUNOFF').retrieved_on, '2026-11-02');
  const msRunoffNotice = 'MS-GENERAL-RUNOFF-NOTICE-20261130';
  assert.ok(runoff('MS').source_ids.includes(msRunoffNotice));
  assert.ok(runoff('MS').desk_source_ids.includes(msRunoffNotice));
  assert.equal(byId.get(msRunoffNotice).source_updated, '2026-11-24');
});

test('contests come only from an official ballot source, with no candidate names', () => {
  assert.deepEqual(runoffs.filter(row => row.contests).map(row => row.state), ['LA'], 'GA and MS keep the generic offices text');
  const official = new Set(register.filter(row => row.publisher === 'Louisiana Secretary of State').map(row => row.id));
  for (const contest of runoff('LA').contests) {
    assert.ok(contest.source_ids.every(id => official.has(id)), contest.label);
    assert.match(contest.label, /^(U\.S\. House|State Senate), District \d+/);
  }
});

test('the calendar link requires current early-voting and absentee-return instructions', () => {
  const ics = decodeIcs(readFileSync(new URL('../../public/downloads/midterm-watch-voting-2026-10-20.ics', import.meta.url)));
  assert.equal(icsHasCurrentRunoffEvent(ics, runoff('LA')), true);
  const ms = runoff('MS');
  assert.match(ms.early_voting_note, /^November 30, 2026 update:.*ended at noon Central time on November 28, 2026/);
  assert.ok(ms.early_voting_note_source_ids.includes('MS-GENERAL-RUNOFF-NOTICE-20261130'));
  assert.equal(icsHasCurrentRunoffEvent(ics, ms), true);
  const stale = ics.replace('5 p.m. Central time December 8', 'December 8');
  assert.equal(icsHasCurrentRunoffEvent(stale, ms), false);
  // The October 20 file's Georgia event still says "through November 25".
  assert.equal(icsHasCurrentRunoffEvent(ics, runoff('GA')), false);
});

test('home page leads with the next dated item after the Louisiana runoffs', () => {
  const source = readFileSync(new URL('../../app/page.tsx', import.meta.url), 'utf8');
  assert.ok(source.includes('the 120th Congress begins at noon on Sunday, January 3, 2027, unless Congress sets a different day by law'));
  assert.ok(source.includes('href="https://constitution.congress.gov/constitution/amendment-20/"'));
  assert.ok(source.includes('Track all 435 House races'));
  assert.doesNotMatch(source, /UntilRunoffsEnd/, 'the hero no longer waits for the visitor date to drop the December 12 text');
  assert.ok(!source.includes('Runoffs: Georgia and Mississippi on December 1, Louisiana on December 12.'));
  assert.doesNotMatch(source, /Louisiana House contests may require a December runoff/);
  assert.doesNotMatch(source, /RunoffNotice/);
});

// The built home page, when out/ is a fresh `npm run build` from this checkout.
const buildIdFile = new URL('../../.next/BUILD_ID', import.meta.url);
const buildId = existsSync(buildIdFile) ? readFileSync(buildIdFile, 'utf8').trim() : null;
const freshExport = Boolean(buildId) && existsSync(new URL(`../../out/_next/static/${buildId}`, import.meta.url));
if (process.env.REQUIRE_STATIC_EXPORT === '1') assert.ok(freshExport, 'Run npm run build before export regression tests');
// &amp; is decoded last so an escaped entity such as &amp;quot; is not unescaped twice.
const decode = html => html.replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');

test('built home page: runoff title, description budget, Event data and section order', { skip: freshExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  const home = readFileSync(new URL('../../out/index.html', import.meta.url), 'utf8');
  const title = decode(home.match(/<title>(.*?)<\/title>/)[1]);
  assert.equal(title, 'The 120th Congress Begins Jan. 3, 2027 · Midterm Watch');
  assert.ok(title.length <= 70, `title is ${title.length} characters`);
  const description = decode(home.match(/<meta name="description" content="(.*?)"/)[1]);
  assert.equal(description, 'Louisiana voted Dec. 12; the Secretary of State posts the official results. Under the 20th Amendment, the 120th Congress begins at noon on Jan. 3, 2027.');
  assert.ok(description.length <= 160, `description is ${description.length} characters`);

  const blocks = [...home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));
  const events = blocks.flatMap(block => block['@graph'] ?? [block]).filter(node => node['@type'] === 'Event');
  assert.deepEqual(events.map(event => event.startDate).sort(), ['2026-12-01', '2026-12-01', '2026-12-12']);
  for (const event of events) {
    assert.equal(event.eventAttendanceMode, 'https://schema.org/OfflineEventAttendanceMode');
    assert.match(event.url, /^https:\/\/midtermwatch\.com\/states\/(ga|ms|la)\/$/);
    assert.ok(event.location?.address?.addressRegion, event.name);
    assert.equal(event.performer, undefined);
    assert.equal(event.organizer, undefined);
  }

  assert.ok(home.includes('The 2026 midterms · after the Louisiana runoffs'));
  const hero = home.slice(home.indexOf('<h1'), home.indexOf('aria-label="Election coverage"'));
  assert.match(hero, /Next: under the .*20th Amendment.*, the 120th Congress begins at noon on Sunday, January 3, 2027/s);
  assert.ok(hero.indexOf('120th Congress') < hero.indexOf('December 12'), 'the next dated item leads');
  assert.ok(hero.includes('href="https://voterportal.sos.la.gov/Graphical"'));
  // Built after December 12, the static aside is the post-election masthead, not a desk of past runoffs.
  assert.doesNotMatch(home, /data-runoff-desk/);
  assert.ok(home.includes('Official results by state'));
  assert.ok(home.indexOf('Official results by state') < home.indexOf('Election Day results · November 3, 2026'));
  assert.doesNotMatch(home, /days? until/, 'no countdown on the static first paint');
  assert.doesNotMatch(home, /runoff-notice-heading|Separate registration dates for possible runoffs/);
  assert.doesNotMatch(home, /Louisiana House contests may require a December runoff/);
  assert.doesNotMatch(home, /KEVYN-WRITE/);
});

const sampleBallotUrl = 'https://voterportal.sos.la.gov/sampleballot';
const louisianaLookupUrl = 'https://voterportal.sos.la.gov/';
const georgiaLookupUrl = 'https://mvp.sos.ga.gov/s/';

function assertLouisianaActions(html) {
  assert.ok(html.includes('href="https://voterportal.sos.la.gov/Graphical"'));
  const sampleBallot = html.indexOf('href="' + sampleBallotUrl + '"');
  const pollingPlace = html.indexOf('href="' + louisianaLookupUrl + '"', sampleBallot);
  assert.ok(sampleBallot >= 0 && sampleBallot < pollingPlace, 'the ballot lookup precedes polling-place lookup');
  assert.match(html, /Early voting(?: dates)?<\//);
  assert.doesNotMatch(html, /Early voting \(ended\)/);
  assert.doesNotMatch(html, /voterportal\.sos\.la\.gov\/earlyvoting/);
  assert.match(html, /November 28–December 5, excluding Sunday November 29, 8:30 a\.m\.–6 p\.m\..{0,6}Central time/s);
}

test('Louisiana runoff guidance links results and archived ballot/location lookups', () => {
  const fragment = readFileSync(new URL('../../content/refresh/fragments/runoffs/la.html', import.meta.url), 'utf8');
  assertLouisianaActions(fragment);
  assert.match(fragment, /request deadline was 4:30 p\.m\. Central time on December 8 and the registrar’s receipt deadline was 4:30 p\.m\. Central time on December 11/);
  assert.match(fragment, /<a href="https:\/\/www\.sos\.la\.gov\/elections-voting\/election-dates">Military and overseas voters had different deadlines\.<\/a>/);
  assert.match(fragment, /7 a\.m\.–8 p\.m\. Central time on Saturday December 12/);
});

test('built runoff guides show the local next actions', { skip: freshExport ? false : 'no fresh static export' }, () => {
  const readExport = path => {
    const html = readFileSync(new URL('../../out/' + path + '/index.html', import.meta.url), 'utf8');
    const mainStart = html.indexOf('<main id="main">');
    const mainEnd = html.indexOf('</main>', mainStart);
    assert.ok(mainStart >= 0 && mainEnd > mainStart, path);
    return html.slice(mainStart, mainEnd);
  };
  for (const path of ['states/la', 'results/la']) {
    const fragment = readExport(path).match(/<article[^>]*>\s*<p id="louisiana-runoff">[\s\S]*?<\/article>/)?.[0];
    assert.ok(fragment, path);
    assertLouisianaActions(fragment);
  }

  // The home-page desk cards are gone from exports built after December 12; the guides keep the same facts.
  // The dated election entries render the same fragments through DeadlineList.
  for (const path of ['states/ga', 'results/ga', 'elections/GA/georgia/da691886f7a6ce57']) {
    const guide = readExport(path);
    const doraville = guide.indexOf('id="doraville-runoff"');
    assert.notEqual(doraville, -1, path);
    const note = guide.slice(doraville, guide.indexOf('</p>', doraville));
    assert.match(note, /Election Day was Tuesday, December 1, 2026\. Advance voting ended November 25/);
    assert.ok(note.includes('href="' + georgiaLookupUrl + '"'), path);
    const chatham = guide.indexOf('id="chatham-school-board-runoff"');
    assert.notEqual(chatham, -1, path);
    assert.match(guide.slice(chatham, guide.indexOf('</div>', chatham)), /lists 15 participating precincts/);
    assert.match(guide, /The absentee application deadline passed on November 20/);
  }
  for (const path of ['states/ms', 'results/ms', 'elections/MS/mississippi/b7d3d9575f9d794c']) {
    const guide = readExport(path);
    assert.match(guide, /Poll hours for participating precincts: 7 a\.m\. to 7 p\.m\. Central time/);
    assert.match(guide, /In-person absentee voting ended at noon Central time on November 28/);
    assert.match(guide, /had to receive the ballot by 5 p\.m\. Central time on December 8/);
  }
  const texas = readExport('states/tx');
  assert.match(texas, /id="webb-laredo-district-eight"[^<]*<\/h3>\s*<p>Voting ended <time datetime="2026-12-05">Saturday, December 5, 2026<\/time>/);
  assert.match(texas, /id="webb-joint-general-runoff"[^<]*<\/h3>\s*<p>Voting ended <time datetime="2026-12-12">Saturday, December 12, 2026<\/time>/);
  assert.match(texas, /early voting ended December 1/);
  assert.match(texas, /ballot-by-mail application deadline expired December 1/);
  assert.match(texas, /id="el-paso-city-runoff".*Saturday, December 12, 2026.*times in Mountain time.*2,603.*971.*2,024/s);

  const hub = readExport('states');
  assert.ok(hub.includes('href="/states/tx/#corpus-christi-runoff"'));
  assert.ok(hub.includes('href="/states/fl/#el-portal-runoff"'));
  const corpus = texas.match(/<section id="corpus-christi-runoff"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(corpus, /Completed December 12 Corpus Christi municipal runoff/);
  assert.match(corpus, /November 30 through December 4 \(8 a\.m\.–5 p\.m\. CT\) and December 7–8 \(7 a\.m\.–7 p\.m\. CT\)/);
  assert.match(corpus, /deadline expired Tuesday, December 1, at 5 p\.m\./);
  assert.match(corpus, /15,261/);
  assert.match(corpus, /december-12th-joint-runoff-unofficial-cumulative-results\.pdf/);

  const florida = readExport('states/fl');
  const elPortal = florida.match(/<section id="el-portal-runoff"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(elPortal, /Completed December 8 Village of El Portal municipal runoff/);
  assert.match(elPortal, /enr\.electionsfl\.org\/DAD\/4135\/Summary\//);
  assert.match(elPortal, /official December 8 El Portal runoff results/);
  assert.match(elPortal, /Kerby J\. Altidor 262 \(69\.68%\)/);
  assert.match(elPortal, /Odabachian 211 \(56\.42%\)/);
  assert.match(elPortal, /request deadline expired November 26 at 5 p\.m\./);
  assert.ok(elPortal.includes('href="https://www.votemiamidade.gov/elections/voters/information.page"'));
  assert.doesNotMatch(elPortal, /November 19|early voting/i);
  const decemberFirst = florida.match(/<section id="miami-dade-municipal-runoffs"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(decemberFirst, /Sunny Isles Beach held municipal runoffs/);
  assert.doesNotMatch(decemberFirst, /hold municipal runoffs|have temporarily changed|confirm your assigned Election Day polling place/i);
});
