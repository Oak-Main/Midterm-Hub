// Technical SEO check over the exported static site.
//
// Reads the `out/` export produced by `npm run build` and reports, per issue
// type: broken internal links, links aimed at URLs the edge redirects, broken
// fragment targets, orphan pages, pages missing from the sitemap, sitemap URLs
// that do not resolve, duplicate titles, missing or duplicate meta
// descriptions, canonicals that point off-page, and images without width and
// height.
//
// Redirect rules are the ones this repo declares: `cloudflare/src/worker.js`
// (www -> apex, http -> https, uppercase `/states/XX/` -> lowercase) and
// `next.config.ts` (`trailingSlash: true`, so a slashless path is redirected
// to its directory form). No rule is invented here.
//
// Usage: node scripts/check-links.mjs [export-root] [--json]
//
// With no argument the check reads out/ and requires it to be a fresh export of
// this checkout. An explicit root is audited as given.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const canonicalOrigin = 'https://midtermwatch.com';

// The error documents are not indexable pages; they are excluded from the
// page inventory and from orphan detection.
const errorPaths = new Set(['/404.html', '/404/', '/_not-found/']);

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// Schemes that never name a page of this site. `data:` and `vbscript:` are
// listed with `javascript:` so no inline payload is ever treated as a route.
const nonPageSchemes = ['mailto:', 'tel:', 'javascript:', 'data:', 'vbscript:'];

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([a-zA-Z:_-]+)="([^"]*)"/g)].map(match => [match[1].toLowerCase(), match[2]]));
}

const entities = new Map([['amp', '&'], ['quot', '"'], ['#39', "'"], ['lt', '<'], ['gt', '>']]);

// One pass, so a decoded entity is never decoded a second time.
function decodeEntities(value) {
  return value.replace(/&(amp|quot|#39|lt|gt);/g, (match, name) => entities.get(name));
}

// The site's own hosts. A link to any of them is an internal link, including
// the forms the edge redirects.
const ownHosts = new Set(['midtermwatch.com', 'www.midtermwatch.com']);

// True when the edge would answer this URL with a redirect instead of the page.
function redirectRule(url) {
  if (!ownHosts.has(url.host)) return null;
  if (url.host === 'www.midtermwatch.com') return 'www-to-apex';
  if (url.protocol === 'http:') return 'http-to-https';
  const state = url.pathname.match(/^\/states\/([A-Za-z]{2})\/?$/);
  if (state && state[1] !== state[1].toLowerCase()) return 'uppercase-state-code';
  return null;
}

/**
 * Audit one exported site.
 * @param {string} root directory holding the static export (the `out/` folder)
 */
export function audit(root) {
  const exportRoot = resolve(root);
  const urlPathFor = file => {
    const rel = relative(exportRoot, file).split(sep).join('/');
    if (rel === 'index.html') return '/';
    if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
    return '/' + rel;
  };

  const htmlFiles = walk(exportRoot).filter(file => file.endsWith('.html'));
  // Every other exported file is a link target too: downloads, OG cards, the
  // stylesheet chunks and the RSC payloads.
  const staticFiles = new Set(
    walk(exportRoot)
      .filter(file => !file.endsWith('.html'))
      .map(file => '/' + relative(exportRoot, file).split(sep).join('/'))
  );

  const pages = new Map();
  for (const file of htmlFiles) {
    const path = urlPathFor(file);
    if (errorPaths.has(path)) continue;
    const html = readFileSync(file, 'utf8');
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? null;
    let description = null;
    let canonical = null;
    const images = [];
    const ids = new Set();
    for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
      const attrs = attributes(tag);
      if ((attrs.name ?? '').toLowerCase() === 'description') description = decodeEntities(attrs.content ?? '').trim();
    }
    for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
      const attrs = attributes(tag);
      if ((attrs.rel ?? '').toLowerCase().split(/\s+/).includes('canonical')) canonical = decodeEntities(attrs.href ?? '').trim();
    }
    for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
      const attrs = attributes(tag);
      images.push({ src: attrs.src ?? '', width: attrs.width ?? null, height: attrs.height ?? null });
    }
    for (const match of html.matchAll(/\sid="([^"]+)"/g)) ids.add(match[1]);
    const links = [];
    for (const tag of html.match(/<a\b[^>]*>/g) ?? []) {
      const href = attributes(tag).href;
      if (href) links.push(decodeEntities(href));
    }
    pages.set(path, { path, file, title, description, canonical, images, ids, links });
  }

  const pagePaths = new Set(pages.keys());
  const internalUrl = raw => {
    const value = raw.trim();
    if (!value) return null;
    if (value.startsWith('#')) return null;
    if (nonPageSchemes.some(scheme => value.startsWith(scheme))) return null;
    try {
      return new URL(value, canonicalOrigin + '/');
    } catch {
      return null;
    }
  };

  const brokenLinks = [];
  const redirectedLinks = [];
  const brokenAnchors = [];
  const outboundLinks = [];
  const inbound = new Map([...pagePaths].map(path => [path, []]));

  // A slashless path that names a directory route is redirected by the host,
  // because `next.config.ts` sets `trailingSlash: true`.
  const directoryRedirect = path => {
    if (path === '/' || path.endsWith('/')) return null;
    if (staticFiles.has(path)) return null;
    return pagePaths.has(path + '/') ? 'missing-trailing-slash' : null;
  };

  for (const page of pages.values()) {
    for (const href of page.links) {
      // A bare "#fragment" is an in-page anchor on the current page.
      if (href.trim().startsWith('#')) {
        const fragment = href.trim().slice(1);
        if (fragment && !page.ids.has(fragment)) {
          brokenAnchors.push({ from: page.path, href, target: page.path, fragment });
        }
        continue;
      }
      const url = internalUrl(href);
      if (!url) continue;
      const rule = redirectRule(url);
      if (rule) redirectedLinks.push({ from: page.path, href: url.href, rule });
      if (!ownHosts.has(url.host)) {
        outboundLinks.push({ from: page.path, href: url.href });
        continue;
      }
      const target = url.pathname;
      const directoryRule = directoryRedirect(target);
      if (directoryRule) redirectedLinks.push({ from: page.path, href: url.href, rule: directoryRule });
      // A redirected link names the same page in another spelling. Resolve it
      // so the redirect is reported once, not also as a broken link.
      const resolved = rule === 'www-to-apex' || rule === 'http-to-https'
        ? target
        : rule === 'uppercase-state-code'
          ? target.toLowerCase()
          : directoryRule === 'missing-trailing-slash'
            ? target + '/'
            : target;
      if (!pagePaths.has(resolved) && !staticFiles.has(resolved)) {
        if (!rule && !directoryRule) brokenLinks.push({ from: page.path, href: url.href });
        continue;
      }
      if (pagePaths.has(resolved)) {
        if (resolved !== page.path) inbound.get(resolved).push(page.path);
        const fragment = url.hash.replace(/^#/, '');
        if (fragment && !pages.get(resolved).ids.has(fragment)) {
          brokenAnchors.push({ from: page.path, href: url.href, target: resolved, fragment });
        }
      }
    }
  }

  const sitemapFile = join(exportRoot, 'sitemap.xml');
  const sitemapUrls = existsSync(sitemapFile)
    ? [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => decodeEntities(match[1]))
    : [];
  const sitemapPaths = new Set();
  const sitemapBroken = [];
  for (const loc of sitemapUrls) {
    let url;
    try {
      url = new URL(loc);
    } catch {
      sitemapBroken.push(loc);
      continue;
    }
    if (url.origin !== canonicalOrigin) {
      sitemapBroken.push(loc);
      continue;
    }
    sitemapPaths.add(url.pathname);
    if (!pagePaths.has(url.pathname)) sitemapBroken.push(loc);
  }

  const missingFromSitemap = [...pagePaths].filter(path => !sitemapPaths.has(path)).sort();
  const orphanPages = [...pagePaths].filter(path => inbound.get(path).length === 0).sort();

  const titleGroups = new Map();
  const descriptionGroups = new Map();
  for (const page of pages.values()) {
    if (page.title) titleGroups.set(page.title, [...(titleGroups.get(page.title) ?? []), page.path]);
    if (page.description) descriptionGroups.set(page.description, [...(descriptionGroups.get(page.description) ?? []), page.path]);
  }
  const duplicateTitles = [...titleGroups].filter(([, paths]) => paths.length > 1).map(([title, paths]) => ({ title, paths: paths.sort() }));
  const duplicateDescriptions = [...descriptionGroups].filter(([, paths]) => paths.length > 1).map(([description, paths]) => ({ description, paths: paths.sort() }));
  const missingTitles = [...pages.values()].filter(page => !page.title).map(page => page.path).sort();
  const missingDescriptions = [...pages.values()].filter(page => !page.description).map(page => page.path).sort();

  const offPageCanonicals = [];
  for (const page of pages.values()) {
    if (!page.canonical) {
      offPageCanonicals.push({ path: page.path, canonical: null, reason: 'missing' });
      continue;
    }
    const expected = canonicalOrigin + (page.path === '/' ? '/' : page.path);
    if (page.canonical !== expected) {
      const reason = URL.canParse(page.canonical) ? 'off-page' : 'unparseable';
      offPageCanonicals.push({ path: page.path, canonical: page.canonical, reason });
    }
  }

  const imagesWithoutDimensions = [];
  for (const page of pages.values()) {
    for (const image of page.images) {
      if (!image.width || !image.height) imagesWithoutDimensions.push({ path: page.path, src: image.src, width: image.width, height: image.height });
    }
  }

  return {
    root: exportRoot,
    pages: pages.size,
    sitemapUrls: sitemapUrls.length,
    brokenLinks,
    redirectedLinks,
    brokenAnchors,
    orphanPages,
    missingFromSitemap,
    sitemapBroken,
    duplicateTitles,
    missingTitles,
    missingDescriptions,
    duplicateDescriptions,
    offPageCanonicals,
    imagesWithoutDimensions,
    outboundLinks,
  };
}

// Categories that gate the build. The rest are reported so the sweep can
// track them without failing CI on editorial work that is still outstanding.
export const gating = {
  'broken internal links': 'brokenLinks',
  'links pointing at redirected URLs': 'redirectedLinks',
  'broken fragment targets': 'brokenAnchors',
  'pages missing from the sitemap': 'missingFromSitemap',
  'sitemap URLs that 404': 'sitemapBroken',
  'canonicals pointing off-page': 'offPageCanonicals',
  'orphan pages': 'orphanPages',
};

export function formatReport(report) {
  const lines = [`Link and sitemap check over ${report.root ?? 'out/'}`, `Pages checked: ${report.pages} · sitemap URLs: ${report.sitemapUrls}`];
  for (const [label, key] of Object.entries(gating)) {
    const count = report[key].length;
    lines.push(`  ${count === 0 ? 'ok  ' : 'FAIL'} ${label}: ${count}`);
  }
  lines.push(`  --   duplicate titles: ${report.duplicateTitles.length}`);
  lines.push(`  --   missing titles: ${report.missingTitles.length}`);
  lines.push(`  --   missing meta descriptions: ${report.missingDescriptions.length}`);
  lines.push(`  --   duplicate meta descriptions: ${report.duplicateDescriptions.length}`);
  lines.push(`  --   images without width and height: ${report.imagesWithoutDimensions.length}`);
  lines.push(`  --   external links (not checked): ${report.outboundLinks.length}`);
  return lines.join('\n');
}

export function failures(report) {
  return Object.entries(gating)
    .map(([label, key]) => [label, report[key].length])
    .filter(([, count]) => count > 0);
}

/**
 * True when the export in `root` is the export of the build in this checkout.
 * The repo tracks an older partial out/ snapshot, so auditing it would report
 * defects that belong to a superseded edition. The chunks the exported home
 * page loads are compared with the ones the current build produced.
 */
export function isFreshExport(root) {
  const exportDir = resolve(root);
  const index = join(exportDir, 'index.html');
  const source = join(resolve(exportDir, '..'), '.next', 'static', 'chunks');
  if (!existsSync(index) || !existsSync(source)) return false;
  const html = readFileSync(index, 'utf8');
  const names = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/([^"'\\]+\.js)/g)].map(match => match[1]))];
  if (!names.length) return false;
  return names.every(name => {
    const exported = join(exportDir, '_next', 'static', 'chunks', name);
    const built = join(source, name);
    return existsSync(exported) && existsSync(built) && readFileSync(exported).equals(readFileSync(built));
  });
}

function main() {
  // The optional first positional argument is the export root; flags are not.
  const positional = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
  const exportRoot = resolve(positional[0] ?? join(process.cwd(), 'out'));
  if (!existsSync(exportRoot)) {
    console.error(`No static export found at ${exportRoot}. Run \`npm run build\` before this check.`);
    process.exit(1);
  }
  // An explicit root is audited as given. The default out/ must be a fresh
  // export of this checkout; the tracked snapshot is a superseded edition.
  if (!positional[0] && !isFreshExport(exportRoot)) {
    const message = `${exportRoot} is not a fresh export of this checkout. Run \`npm run build\` first.`;
    if (process.env.CI) {
      console.error(message);
      process.exit(1);
    }
    console.log(`Skipped: ${message}`);
    return;
  }
  const report = audit(exportRoot);
  if (process.argv.includes('--json')) {
    // The external-link list runs to thousands of rows; the count and the
    // distinct hosts are what a reader needs.
    const { outboundLinks, ...rest } = report;
    const hosts = [...new Set(outboundLinks.map(link => new URL(link.href).host))].sort();
    console.log(JSON.stringify({ ...rest, outboundLinkCount: outboundLinks.length, outboundHosts: hosts }, null, 2));
  } else {
    console.log(formatReport(report));
  }
  const failed = failures(report);
  if (failed.length) {
    console.error('\nFailing categories:');
    for (const [label, count] of failed) console.error(`  ${label}: ${count}`);
    console.error('\nDetails:');
    console.error(JSON.stringify(Object.fromEntries(Object.entries(gating).map(([, key]) => [key, report[key]])), null, 2));
    process.exit(1);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
