import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pastRegistration, pastStateGuide } from '../../lib/past-registration.mjs';
import { localNotices } from '../../lib/local-notices.ts';

const root = new URL('../../', import.meta.url);
const records = JSON.parse(readFileSync(new URL('content/refresh/content-package.json', root), 'utf8')).state_registration_records;
const skip = process.env.REQUIRE_STATIC_EXPORT !== '1' && !existsSync(new URL('out/index.html', root));

test('every November 3 registration note has a past-tense version', () => {
  for (const row of records) {
    const text = pastRegistration(row.registration_action);
    assert.doesNotMatch(text, /remains available|is available/, row.state);
    const html = readFileSync(new URL(`content/refresh/fragments/states/${row.state.toLowerCase()}.html`, root), 'utf8');
    assert.ok(pastStateGuide(html, row.registration_action).includes(`<p>${text} `), row.state);
  }
  assert.throws(() => pastRegistration('Register now.'), /No past-tense wording/);
});

test('built pages no longer offer registration for November 3', { skip }, () => {
  for (const path of ['states/', ...records.map((row) => `states/${row.state.toLowerCase()}/`)]) {
    assert.doesNotMatch(readFileSync(new URL(`out/${path}index.html`, root), 'utf8'), /registration remains available/, path);
  }
});

test('every local fragment is either a dated notice or a finished-election record', () => {
  const notices = new Set(localNotices.map((notice) => notice.file));
  for (const name of readdirSync(new URL('content/refresh/fragments/local/', root))) {
    const text = readFileSync(new URL(`content/refresh/fragments/local/${name}`, root), 'utf8');
    if (!notices.has(`local/${name}`)) assert.match(text, /Completed|Voting ended|results/i, `${name}: give a live notice an end date in lib/local-notices.ts`);
  }
  for (const notice of localNotices) assert.match(notice.ends, /^\d{4}-\d{2}-\d{2}$/);
});
