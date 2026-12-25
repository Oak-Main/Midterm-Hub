import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const out = new URL('../../out/', import.meta.url);
const skip = process.env.REQUIRE_STATIC_EXPORT !== '1' && !existsSync(new URL('index.html', out));

function section(state, id) {
  const html = readFileSync(new URL(`states/${state}/index.html`, out), 'utf8');
  const start = html.indexOf(`<section id="${id}"`);
  const end = html.indexOf('</section>', start);
  assert.ok(start >= 0 && end > start, `${state} district note`);
  return html.slice(start, end);
}

test('Mississippi Senate 34 reads as a finished election, with no instruction to vote', { skip }, () => {
  const note = section('ms', 'mississippi-senate-district-34');
  assert.match(note, /Completed <time datetime="2026-12-22">/);
  assert.match(note, /Voting ended Tuesday, December 22, 2026/);
  assert.match(note, /Polls were open/);
  assert.match(note, /boundaries adopted in 2022/);
  assert.match(note, /elections_results_2026_certified\.aspx/);
  assert.doesNotMatch(note, /may cast a ballot|before traveling|Find your assigned polling place/);
});

test('Miami-Dade state primaries include ballot tracking and retain the separate municipal instructions', { skip }, () => {
  const note = section('fl', 'miami-dade-january-26-special-elections');
  assert.match(note, /2026-12-28/);
  assert.match(note, /2027-01-14T17:00:00-05:00/);
  assert.match(note, /track your ballot/);
  assert.match(note, /<li><strong>Cutler Bay Council Seat 2:/);
});

test('Florida separates current ID rules from the scheduled January 1 change without telling every voter to re-register', { skip }, () => {
  const html = readFileSync(new URL('states/fl/index.html', out), 'utf8');
  const note = section('fl', 'florida-voter-rules-january-2027');
  assert.match(note, /The earlier rules apply through/);
  assert.match(note, /registration rules from <time datetime="2027-01-01">/i);
  assert.match(note, /No longer accepted:<\/strong> student IDs, debit or credit cards/);
  assert.match(note, /does not require current voters to register again/);
  assert.match(note, /show photo ID, not separate proof of citizenship/);
  assert.match(note, /Court challenges are pending/);
  assert.match(note, /no order blocking the January 1 changes/);
  assert.match(note, /rel1796927192176692/);
  const january = html.indexOf('id="miami-dade-january-26-special-elections"');
  const rules = html.indexOf('id="florida-voter-rules-january-2027"');
  const archive = html.indexOf('Florida · November 3, 2026');
  assert.ok(january >= 0 && rules > january && archive > rules, 'the note sits between the January elections and the 2026 archive');
});
