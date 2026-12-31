import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { certificationDateLabel, officialResultsProblems, officialUpdateProblems, officialUpdateRowConflicts, officialUpdatesForPath, sortOfficialUpdates } from '../../lib/election-night.ts';

// Official post-election updates: dated, source-linked authority documents for
// covered contests. These tests pin the publication rules (scope, unofficial
// labels, certification evidence, no inferred values) and, when a build exists,
// the rendered pages.

const json = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const { events } = json('content/election-night/official-updates.json');
const official = json('content/election-night/official-results.json');
const codes = official.rows.map((row) => row.state);
const buildIdFile = new URL('../../.next/BUILD_ID', import.meta.url);
const buildId = existsSync(buildIdFile) ? readFileSync(buildIdFile, 'utf8').trim() : null;
const hasExport = Boolean(buildId) && existsSync(new URL(`../../out/_next/static/${buildId}`, import.meta.url));
if (process.env.REQUIRE_STATIC_EXPORT === '1') assert.ok(hasExport, 'Run npm run build before export regression tests');
const housePaths = new Set(json('content/refresh/content-package.json').house_races.map((race) => `/house/${race.district.toLowerCase()}/`));
const page = (path) => readFileSync(new URL(`../../out/${path}`, import.meta.url), 'utf8').replaceAll('<!-- -->', '').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');

const base = () => ({
  id: 'CT-2026-11-06-sample', state: 'CT', kind: 'corrected_tally', status: 'Unofficial; not certified',
  authority: 'Town Clerk', summary: 'A town return was amended.',
  contests: [{ contest: 'U.S. House, Connecticut District 1', coverage: 'U.S. House race page', race_path: '/house/ct-1/', candidates: 'A (D)', scope_kind: 'local_unit', scope: 'Town return only; not a district total', before: '1', after: '2', change: '+1' }],
  sources: [{ url: 'https://example.gov/a.pdf', title: 'Return', publisher: 'Town', version: null, sha256: null, checked_at: '2026-11-10T17:00:00Z' }],
  dates: { published: null, effective: null, certified: null, printed: null, first_observed: null, last_checked: '2026-11-10T17:00:00Z' },
  caveats: [],
});

test('the committed official-updates record is publishable', () => {
  assert.deepEqual(officialUpdateProblems(events, codes, housePaths), []);
  assert.deepEqual(officialUpdateRowConflicts(events, official.rows), []);
  assert.deepEqual(officialResultsProblems(official.rows), []);
});

const problemsFor = (patch) => officialUpdateProblems([{ ...base(), ...patch }], codes, housePaths);
const withDates = (dates) => ({ dates: { ...base().dates, ...dates } });
const withContest = (contest) => ({ contests: [{ ...base().contests[0], ...contest }] });

test('validator: the sample event passes', () => assert.deepEqual(problemsFor({}), []));

test('validator: uncertified events must say unofficial; a corrected tally carries no certification date', () => {
  assert.ok(problemsFor({ status: 'Corrected' }).some((p) => /unofficial/.test(p)));
  assert.ok(problemsFor(withDates({ certified: '2026-11-10' })).some((p) => /only a certification event/.test(p)));
  assert.ok(problemsFor({ kind: 'completed_recount', status: 'Recount result', ...withDates({ effective: '2026-11-12', certified: '2026-11-20' }) }).some((p) => /only a certification event/.test(p)), 'a local recount never reads as certified');
  assert.ok(problemsFor({ status: 'Unofficial; not certified.' }).some((p) => /punctuation/.test(p)));
});

test('validator: certifications need a dated act and full-contest scope; partial scope is a local certification', () => {
  const certified = { kind: 'certification', status: 'Certified by the State Board', ...withDates({ certified: '2026-11-10' }) };
  assert.ok(problemsFor({ kind: 'certification', status: 'Certified' }).some((p) => /date of the certification act/.test(p)));
  assert.ok(problemsFor(certified).some((p) => /speaks for the whole contest/.test(p)), 'a town scope cannot be a full certification');
  assert.deepEqual(problemsFor({ ...certified, ...withContest({ scope_kind: 'full_contest', scope: 'Full contest, statewide' }) }), []);
  assert.deepEqual(problemsFor({ ...certified, kind: 'local_certification' }), []);
  assert.ok(problemsFor({ ...certified, kind: 'local_certification', ...withContest({ scope_kind: 'full_contest', scope: 'Full contest' }) }).some((p) => /requires local_unit scope/.test(p)));
  assert.ok(problemsFor({ ...certified, status: 'Unofficial certification', ...withContest({ scope_kind: 'full_contest', scope: 'Full contest' }) }).some((p) => /must not call the result unofficial/.test(p)));
  for (const scope of ['Orleans Parish', 'Seminole County portion', 'Ward 5', 'Full contest, town returns only']) {
    assert.ok(problemsFor({ ...certified, ...withContest({ scope_kind: 'full_contest', scope }) }).some((p) => /full-contest scope must not/.test(p)), scope);
  }
  assert.ok(problemsFor({ ...certified, kind: 'withdrawn_certification', ...withContest({ scope_kind: 'full_contest', scope: 'Full contest' }) }).some((p) => /withdrawn certification must say so/.test(p)));
});

test('validator: a completed recount needs a completion or publication date', () => {
  assert.ok(problemsFor({ kind: 'completed_recount', status: 'Unofficial recount result' }).some((p) => /undated completed recount needs/.test(p)));
  assert.deepEqual(problemsFor({ kind: 'completed_recount', status: 'Unofficial recount result', ...withDates({ effective: '2026-11-12' }) }), []);
});

test('validator: dates must be a calendar day or a UTC timestamp, never loose text', () => {
  for (const loose of ['2026-11', 'Tuesday, November 10, 2026', '11/10/2026', '2026-11-10T09:00:00-05:00', '2026-02-31', '2026-02-31T12:00:00Z']) {
    assert.ok(problemsFor(withDates({ published: loose })).some((p) => /dates\.published/.test(p)), loose);
  }
  assert.ok(problemsFor(withDates({ last_checked: '2026-11-10' })).some((p) => /last_checked must be a UTC timestamp/.test(p)));
  assert.ok(problemsFor(withDates({ last_checked: '2026-11-10T16:00:00Z' })).some((p) => /precedes a source check/.test(p)));
});

test('validator: a local scope must disclaim being a contest total, for any local unit', () => {
  for (const scope of ['Town return only', 'Parish of Orleans', 'Ward 5 only', 'City of Nashua return']) {
    assert.ok(problemsFor(withContest({ scope })).some((p) => /local-unit scope/.test(p)), scope);
  }
  assert.ok(problemsFor(withContest({ scope_kind: 'precinct' })).some((p) => /scope_kind/.test(p)));
});

test('validator: race_path must be an existing House page in the event state', () => {
  assert.ok(problemsFor(withContest({ race_path: '/house/ct-01/' })).some((p) => /not a published House page/.test(p)));
  assert.ok(problemsFor(withContest({ race_path: '/house/ga-2/' })).some((p) => /in CT/.test(p)));
  assert.ok(problemsFor(withContest({ race_path: '/senate/ct/' })).some((p) => /\/house\/ route/.test(p)));
});

test('validator: ids, states, sources and duplicates are checked', () => {
  assert.ok(officialUpdateProblems([base(), base()], codes).some((p) => /duplicate id/.test(p)));
  assert.ok(problemsFor({ id: 'CT-2026-02-31-sample' }).some((p) => /real date/.test(p)), 'impossible id date rejected');
  assert.ok(problemsFor({ state: 'GA' }).some((p) => /state must be/.test(p)));
  assert.ok(problemsFor({ sources: [{ ...base().sources[0], url: 'http://example.gov' }] }).some((p) => /https/.test(p)));
  assert.ok(problemsFor({ sources: [base().sources[0], base().sources[0]] }).some((p) => /duplicate source/.test(p)));
  assert.ok(problemsFor(withContest({ after: null })).some((p) => /prior tally requires/.test(p)));
});

test('a pending results link older than an update for that state is a build error', () => {
  const rows = official.rows.map((row) => row.state === 'CT' ? { ...row, pending: true, checked_at: '2026-11-02T23:39:03Z' } : row);
  assert.ok(officialUpdateRowConflicts([base()], rows).some((p) => /still pending/.test(p)));
});

test('updates render newest authority date first', () => {
  const older = { ...base(), id: 'CT-2026-11-05-older' };
  assert.deepEqual(sortOfficialUpdates([older, base()]).map((event) => event.id), ['CT-2026-11-06-sample', 'CT-2026-11-05-older']);
});

test('validator: label_seen and visitor_note only describe posted 2026 results', () => {
  const row = { ...official.rows[0], page_kind: 'landing', pending: true, label_seen: 'Unofficial Results' };
  assert.ok(officialResultsProblems([row]).some((p) => /label_seen/.test(p)));
  assert.ok(officialResultsProblems([{ ...row, label_seen: undefined, visitor_note: 'Pick the election.' }]).some((p) => /visitor_note/.test(p)));
});

test('every event keeps its reporting-unit scope and states missing values instead of inferring them', () => {
  for (const event of events) {
    for (const contest of event.contests) {
      assert.ok(contest.scope.length > 10, `${event.id}: scope stated in words`);
      if (contest.scope_kind === 'local_unit') assert.match(contest.scope, /not (?:a|the) (?:statewide|district|full)/i, `${event.id}: local scope is never presented as a contest total`);
    }
    if (event.kind === 'corrected_tally') assert.equal(event.dates.certified, null);
  }
});

test('race pages only list events whose contests name that route', () => {
  for (const event of events) for (const contest of event.contests) if (contest.race_path) {
    assert.deepEqual(officialUpdatesForPath(events, contest.race_path), events.filter((candidate) => candidate.contests.some((item) => item.race_path === contest.race_path)));
  }
  assert.deepEqual(officialUpdatesForPath(events, '/house/zz-99/'), []);
});

test('built pages render each event on its state page, the hub and the covered race page', { skip: hasExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  const hub = page('results/index.html');
  for (const event of events) {
    const anchor = `update-${event.id.toLowerCase()}`;
    const state = page(`results/${event.state.toLowerCase()}/index.html`);
    assert.ok(state.includes(`id="${anchor}"`), `${event.id} on its state page`);
    assert.ok(state.includes('No live results or election calls are published here.'), 'disclaimer kept');
    assert.ok(state.includes(event.status), `${event.id} status shown`);
    for (const contest of event.contests) {
      for (const value of [contest.before, contest.after, contest.change].filter(Boolean)) assert.ok(state.includes(value), `${event.id}: ${value}`);
      assert.ok(state.includes(contest.scope), `${event.id}: scope shown`);
      if (contest.race_path) assert.ok(page(`${contest.race_path.slice(1)}index.html`).includes(`/results/${event.state.toLowerCase()}/#${anchor}`), `${contest.race_path} links the update`);
    }
    for (const source of event.sources) assert.ok(state.includes(`href="${source.url}"`), `${event.id}: source link`);
    assert.ok(hub.includes(`/results/${event.state.toLowerCase()}/#${anchor}`), `${event.id} listed on the hub`);
  }
  const withEvents = new Set(events.map((event) => event.state));
  for (const code of codes.filter((code) => !withEvents.has(code))) {
    assert.ok(!page(`results/${code.toLowerCase()}/index.html`).includes('id="official-updates"'), `${code} has no empty updates section`);
  }
});

test('built results pages state each authority link check date and only claim "not posted" for pending rows', { skip: hasExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  for (const row of official.rows) {
    const html = page(`results/${row.state.toLowerCase()}/index.html`);
    assert.equal(html.includes('had not been posted when last checked'), row.pending, `${row.state} availability sentence follows pending`);
    assert.ok(html.includes(`href="${row.url.replaceAll('&', '&amp;')}"`) || html.includes(`href="${row.url}"`), `${row.state} links its authority`);
    if (row.label_seen) assert.ok(html.includes(`“${row.label_seen}”`), `${row.state} label shown`);
    if (row.visitor_note) assert.ok(html.includes(row.visitor_note), `${row.state} visitor note shown`);
  }
});


test('undated completed recounts preserve first observation without inventing publication', () => {
  const event = { ...base(), kind: 'completed_recount', ...withDates({ first_observed: '2026-11-10' }), caveats: ['Publication and completion dates are not stated.'] };
  assert.deepEqual(officialUpdateProblems([event], codes, housePaths), []);
  assert.equal(event.dates.published, null);
  assert.equal(event.dates.effective, null);
  assert.ok(problemsFor({ ...event, caveats: [] }).some(p => /undated completed recount/.test(p)));
  assert.deepEqual(problemsFor(withContest({ before: null, after: '2', change: null })), []);
});

test('official canvass is distinct from dated certification', () => {
  assert.equal(certificationDateLabel('official_canvass'), 'Certification date');
  const event = { ...base(), kind: 'official_canvass', status: 'Official canvass; certification date not established' };
  assert.deepEqual(officialUpdateProblems([event], codes, housePaths), []);
  assert.ok(problemsFor({ ...event, ...withDates({ certified: '2026-11-10' }) }).some(p => /only a certification event/.test(p)));
});

test('coverage pages show only their covered contests', { skip: hasExport ? false : 'no fresh export' }, () => {
  for (const path of ['/house/', '/senate/', '/governors/', '/down-ballot/executives/', '/down-ballot/legislatures/', '/down-ballot/courts/', '/down-ballot/measures/']) {
    const html = page(`${path.slice(1)}index.html`);
    const expected = events.filter(event => event.contests.some(contest => contest.race_path === path || contest.coverage_path === path)).map(event => `/results/${event.state.toLowerCase()}/#update-${event.id.toLowerCase()}`).sort();
    const actual = [...new Set([...html.matchAll(/href="(\/results\/[a-z]{2}\/#update-[^"]+)"/g)].map(match => match[1]))].sort();
    assert.deepEqual(actual, expected, `${path}: exactly the events for covered contests`);
  }
});


test('a dated office announcement may confirm certification without stating the act date', () => {
  const event = { ...base(), kind: 'certification', status: 'Certified by the board', certification_date_unstated: true,
    dates: { ...base().dates, published: '2026-11-10' }, contests: [{ ...base().contests[0], scope_kind: 'full_contest', scope: 'Full contest' }] };
  assert.deepEqual(officialUpdateProblems([event], codes, housePaths), []);
  assert.deepEqual(officialUpdateProblems([{ ...event, dates: { ...base().dates, first_observed: '2026-11-10' } }], codes, housePaths), []);
  assert.ok(officialUpdateProblems([{ ...event, dates: base().dates }], codes, housePaths).length);
  assert.ok(officialUpdateProblems([{ ...event, kind: 'completed_recount' }], codes, housePaths).length);
});


test('December 28 reconciliation preserves proclamation, recount and local scope distinctions', () => {
  const find = (id) => events.find(e => e.id === id);
  const la = find('LA-2026-12-28-house-runoffs-proclamation');
  assert.equal(la.kind, 'official_proclamation');
  assert.equal(la.dates.certified, null);
  assert.equal(la.contests.length, 2);
  assert.deepEqual(la.contests.map(c => c.after), ['Firment 83,500 · Moore 60,719 (22,781-vote margin)', 'Banks 62,126 · Miguez 80,176 (18,050-vote margin)']);
  assert.equal(find('TX-2026-12-22-house-61-recount').dates.certified, null);
  assert.equal(find('IN-2026-12-16-senate-45-clark-recount-certification').contests[0].scope_kind, 'local_unit');
  assert.equal(find('OH-2026-12-15-lucas-house-44-amended-return').contests[0].scope_kind, 'local_unit');
  assert.equal(find('MN-2026-12-14-senate-4-recanvass').contests[0].after, null);
  assert.ok(problemsFor({ ...base(), kind: 'official_proclamation', ...withDates({ certified: '2026-11-10' }) }).some(p => /only a certification event/.test(p)));
});

test('December 30 reconciliation retains certification boundaries and recount margins', () => {
  const find = id => events.find(e => e.id === id);
  const mo = find('MO-2026-12-15-house-69-recount-certification');
  assert.equal(mo.dates.certified, '2026-12-15');
  assert.match(mo.contests[0].after, /60-vote margin/);
  const al = find('AL-2026-12-10-senate-10-recount-certification');
  assert.equal(al.dates.certified, '2026-12-10');
  assert.match(al.contests[0].after, /68-vote margin/);
  const ak = find('AK-2026-12-01-house-29-recount');
  assert.equal(ak.dates.certified, null);
  assert.match(ak.status, /unofficial/);
  assert.match(ak.contests[0].after, /3-vote margin/);
  const wa = find('WA-2026-12-03-state-canvass-certification');
  assert.equal(wa.dates.certified, '2026-12-03');
  assert.match(wa.contests.find(c => c.contest === 'Washington Senate Legislative District 35').after, /279-vote margin/);
  const thurston = find('WA-2026-12-02-senate-35-thurston-recount-certification');
  const kitsap = find('WA-2026-12-07-senate-35-kitsap-recount');
  assert.equal(thurston.kind, 'local_certification');
  assert.equal(thurston.contests[0].scope_kind, 'local_unit');
  assert.equal(kitsap.kind, 'completed_recount');
  assert.equal(kitsap.dates.certified, null);
  assert.equal(kitsap.contests[0].scope_kind, 'local_unit');
  assert.equal(kitsap.contests[0].after, kitsap.contests[0].before);
});
