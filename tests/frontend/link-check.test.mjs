import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit, failures, gating, isFreshExport } from '../../scripts/check-links.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const exportRoot = resolve(repoRoot, 'out');
const script = resolve(repoRoot, 'scripts/check-links.mjs');

// out/ is only meaningful straight after `npm run build` in this checkout: the
// repo tracks an older partial out/ snapshot, and a stale export would report
// defects that belong to a superseded edition.
const hasExport = isFreshExport(exportRoot);

const html = ({ title, description, canonical, body = '' }) => [
  '<!DOCTYPE html><html lang="en"><head>',
  title === null ? '' : `<title>${title}</title>`,
  description === null ? '' : `<meta name="description" content="${description}"/>`,
  `<link rel="canonical" href="${canonical}"/>`,
  '</head><body>', body, '</body></html>',
].join('');

function writePage(root, path, page) {
  const dir = join(root, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html(page), 'utf8');
}

/**
 * A miniature export that trips every issue type the check reports. It is the
 * proof that the check can fail; the real export below must stay clean.
 */
function brokenFixture() {
  const root = mkdtempSync(join(tmpdir(), 'midterm-link-check-'));
  writePage(root, '', {
    title: 'Fixture home',
    description: 'Fixture home description',
    canonical: 'https://midtermwatch.com/',
    body: [
      '<a href="/second/">second</a>',
      '<a href="/missing/">missing</a>',
      '<a href="https://www.midtermwatch.com/second/">www</a>',
      '<a href="https://midtermwatch.com/states/TX/">uppercase state</a>',
      '<a href="/second">slashless</a>',
      '<a href="/second/#nowhere">bad anchor</a>',
      '<a href="#nowhere">bad in-page anchor</a>',
      '<img src="/x.png" alt="no dimensions"/>',
    ].join(' '),
  });
  writePage(root, 'second', {
    title: 'Fixture second',
    description: 'Shared fixture description',
    canonical: 'https://midtermwatch.com/second/',
    body: [
      '<a href="/">home</a>',
      '<a href="/third/">third</a>',
      '<a href="/undocumented/">undocumented</a>',
      '<img src="/y.png" width="10" height="10" alt="has dimensions"/>',
    ].join(' '),
  });
  writePage(root, 'third', {
    title: 'Fixture second',
    description: 'Shared fixture description',
    canonical: 'https://midtermwatch.com/elsewhere/',
    body: '<a href="/">home</a>',
  });
  writePage(root, 'orphan', {
    title: 'Fixture orphan',
    description: null,
    canonical: 'https://midtermwatch.com/orphan/',
  });
  writePage(root, 'undocumented', {
    title: null,
    description: null,
    canonical: 'https://midtermwatch.com/undocumented/',
  });
  writeFileSync(join(root, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '<url><loc>https://midtermwatch.com/</loc></url>',
    '<url><loc>https://midtermwatch.com/second/</loc></url>',
    '<url><loc>https://midtermwatch.com/third/</loc></url>',
    '<url><loc>https://midtermwatch.com/undocumented/</loc></url>',
    '<url><loc>https://midtermwatch.com/ghost/</loc></url>',
    '</urlset>',
  ].join('\n'), 'utf8');
  return root;
}

// One audit of the real export, shared by the assertions below.
let exportReport = null;
const auditedExport = () => (exportReport ??= audit(exportRoot));

test('the link and sitemap check reports every issue type on a broken export', () => {
  const root = brokenFixture();
  try {
    const report = audit(root);
    assert.deepEqual(report.brokenLinks.map(link => link.href), ['https://midtermwatch.com/missing/']);
    assert.deepEqual(
      report.redirectedLinks.map(link => link.rule).sort(),
      ['missing-trailing-slash', 'uppercase-state-code', 'www-to-apex'],
    );
    assert.deepEqual(report.brokenAnchors.map(link => link.fragment).sort(), ['nowhere', 'nowhere']);
    assert.deepEqual(report.orphanPages, ['/orphan/']);
    assert.deepEqual(report.missingFromSitemap, ['/orphan/']);
    assert.deepEqual(report.sitemapBroken, ['https://midtermwatch.com/ghost/']);
    assert.deepEqual(report.duplicateTitles.map(group => group.title), ['Fixture second']);
    assert.deepEqual(report.duplicateTitles[0].paths, ['/second/', '/third/']);
    assert.deepEqual(report.missingTitles, ['/undocumented/']);
    assert.deepEqual(report.missingDescriptions, ['/orphan/', '/undocumented/']);
    assert.deepEqual(report.duplicateDescriptions.map(group => group.description), ['Shared fixture description']);
    assert.deepEqual(report.offPageCanonicals.map(entry => entry.path), ['/third/']);
    assert.deepEqual(report.imagesWithoutDimensions.map(image => image.path), ['/']);
    assert.equal(failures(report).length, Object.keys(gating).length);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the CI gate exits non-zero on a broken export and names the failing categories', () => {
  const root = brokenFixture();
  try {
    let status = 0;
    let output = '';
    try {
      execFileSync(process.execPath, [script, root], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      status = error.status;
      output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    }
    assert.equal(status, 1, 'a broken export must fail the check');
    assert.match(output, /broken internal links: 1/);
    assert.match(output, /sitemap URLs that 404: 1/);
    assert.match(output, /orphan pages: 1/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('CI fails when its default export cannot be verified as fresh', () => {
  const root = mkdtempSync(join(tmpdir(), 'midterm-link-check-stale-'));
  try {
    writePage(join(root, 'out'), '', {
      title: 'Old export fixture',
      description: 'An export without matching Next build assets',
      canonical: 'https://midtermwatch.com/',
    });
    const run = (ci) => spawnSync(process.execPath, [script], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, CI: ci },
    });
    const local = run('');
    assert.equal(local.status, 0);
    assert.match(local.stdout, /Skipped: .*not a fresh export/);
    const inCI = run('true');
    assert.equal(inCI.status, 1);
    assert.match(inCI.stderr, /not a fresh export/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the exported site has no broken link, sitemap, canonical or orphan defect', { skip: hasExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  const report = auditedExport();
  for (const [label, key] of Object.entries(gating)) {
    assert.deepEqual(report[key], [], `${label} must be empty`);
  }
});

test('every exported page carries a title, a description and its own canonical', { skip: hasExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  const report = auditedExport();
  assert.deepEqual(report.missingTitles, []);
  assert.deepEqual(report.missingDescriptions, []);
  assert.deepEqual(report.duplicateTitles, []);
  assert.deepEqual(report.duplicateDescriptions, []);
});

test('the exported site publishes one sitemap URL per page and every one resolves', { skip: hasExport ? false : 'no fresh `npm run build` export in out/' }, () => {
  const report = auditedExport();
  assert.equal(report.sitemapUrls, report.pages);
  assert.deepEqual(report.missingFromSitemap, []);
  assert.deepEqual(report.sitemapBroken, []);
});
