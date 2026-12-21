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

test('Mississippi Senate 34 has poll hours above the Saturday deadline, 2022 boundaries, and official lookup', { skip }, () => {
  const note = section('ms', 'mississippi-senate-district-34');
  const hoursIndex = note.indexOf('Election Day poll hours:');
  const absenteeIndex = note.indexOf('In-person absentee deadline');
  assert.ok(hoursIndex >= 0 && absenteeIndex > hoursIndex, 'poll hours should appear above the absentee deadline');
  assert.match(note, /only for eligible voters in Senate District 34/);
  assert.match(note, /2026-12-22T07:00:00-06:00/);
  assert.match(note, /2026-12-22T19:00:00-06:00/);
  assert.match(note, /7 a\.m\..*7 p\.m\. CT.*5 a\.m\..*5 p\.m\. PT/);
  assert.match(note, /Voters in line at 7 p\.m\. CT may cast a ballot/);
  assert.match(note, /In-person absentee deadline \(passed\)/);
  assert.match(note, /2026-12-19T12:00:00-06:00/);
  assert.match(note, /noon CT \/ 10 a\.m\. PT/);
  assert.match(note, /boundaries adopted in 2022/);
  assert.match(note, /2026%20County%20Election%20Handbook\.revised%2012-30-2025\.pdf#page=42/);
  assert.match(note, /myelectionday\.sos\.state\.ms\.us\/VoterOutreach\/Pages\/VOSearch\.aspx/);
});

test('Miami-Dade state primaries include ballot tracking and retain the separate municipal instructions', { skip }, () => {
  const note = section('fl', 'miami-dade-january-26-special-elections');
  assert.match(note, /2026-12-28/);
  assert.match(note, /2027-01-14T17:00:00-05:00/);
  assert.match(note, /track your ballot/);
  assert.match(note, /<li><strong>Cutler Bay Council Seat 2:/);
});
