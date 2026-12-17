import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const out = new URL('../../out/', import.meta.url);
const skip = process.env.REQUIRE_STATIC_EXPORT !== '1' && !existsSync(new URL('index.html', out));
function html(route) {
  const document = readFileSync(new URL(route + 'index.html', out), 'utf8');
  const start = document.indexOf('<main');
  const end = document.indexOf('</main>', start);
  assert.ok(start >= 0 && end > start, route + ' must have a main landmark');
  return document.slice(start, end);
}

for (const [code, district, votes] of [
  ['ia', 'iowa-senate-district-11', ['174', '19']],
  ['ar', 'arkansas-senate-district-18', ['2,134', '666', '275', '85']],
]) {
  test(code + ' separates December 15 results from the November archive', { skip }, () => {
    const guide = html('states/' + code + '/');
    const results = html('results/' + code + '/');
    const id = district + '-results';
    const start = guide.indexOf('id="' + id + '"');
    const archive = guide.indexOf('November 3, 2026 election archive');
    assert.ok(start > 0 && archive > start);
    const special = guide.slice(start, archive);
    assert.match(special, /Unofficial results/);
    assert.match(special, /Voting ended December 15/);
    assert.doesNotMatch(guide, /can vote in this special election|does not publish vote counts|general election is Tuesday/);
    assert.ok(guide.includes('href="#' + id + '"'));
    assert.ok(results.includes('href="/states/' + code + '/#' + id + '"'));
    assert.match(results, /December 15, 2026 special election.*November 3, 2026 general election/s);
    assert.deepEqual([...special.matchAll(/<td>([\d,]+)<\/td>/g)].map(m => m[1]), votes);
    if (code === 'ia') {
      assert.match(special, /Marion County only/);
      assert.match(special, /7 of 7 eligible Marion County precincts/);
      assert.match(special, /194 ballots cast, 193 recorded a vote/);
      assert.match(special, /Districtwide totals are pending verification/);
      assert.match(special, /marioncountyiowa\.gov\/files\/election_results\/[^"]+\.pdf/);
      assert.match(special, /warrencountyia\.gov/);
      assert.match(results, /Iowa Senate District 11 \(Marion County only\)/);
    } else {
      assert.match(special, /108 of 108 precincts/);
      assert.match(special, /3,160 votes/);
      assert.match(special, /<details>\s*<summary>Archived voting hours/);
    }
  });
}
test('Home, FAQ structured data and Markdown describe dated counts consistently', { skip }, () => {
  const home = readFileSync(new URL('index.html', out), 'utf8');
  const schema = [...home.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(match => match[1]).join(' ');
  for (const text of [html(''), schema, readFileSync(new URL('index.md', out), 'utf8')]) {
    assert.match(text, /Selected state guides show dated, unofficial counts\. Midterm Watch calls no races\./);
    assert.doesNotMatch(text, /reports no vote counts|does not publish vote counts/);
  }
});
