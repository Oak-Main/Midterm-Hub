# Midterm Watch — preview refresh (November 2026)

A preview-only redesign of two pages on midtermwatch.com. Nothing here is wired into
the Next.js app, nothing is deployed, and no file outside `previews/` and `.work/` was
changed.

## Open the review hub

Double-click `index.html` in this folder (or open it in any browser). The hub embeds
both pages and lets you switch:

- **Page** — Home / Georgia guide
- **View** — Before (captured live today) / After (the refresh)
- **Width** — 390 px (phone) / 1440 px (desktop)
- **Tap path** — highlights the two-tap route from the homepage to the state guide or
  official instructions

Screenshots of all eight states are in `shots/`.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | Review hub: before/after, 390/1440, tap-path overlay |
| `before/home.html`, `before/ga.html` | The live pages as captured on 22 Nov 2026 — markup, styles and copy preserved, scripts stripped, fonts served locally |
| `after/home.html`, `after/ga.html` | The refreshed pages |
| `after/assets/after.css` | Design system, section accents, motion, tap-path and capture rules |
| `after/assets/after.js` | Scroll progress, reveal-on-scroll, state combobox, citation disclosure, counters, easter eggs |
| `after/assets/fonts/` | Fraunces and DM Sans woff2, copied from the repo so the preview renders offline |
| `handoff/` | Component handoff: tokens, props, composition, motion, accessibility, data gap, QA, rollout safety |
| `shots/` | Before/after at both widths |

## The before files are evidence, not the local build

The live site is ahead of this checkout: production carries a runoff desk checked
**November 15, 2026**, while `content/refresh/content-package.json` in this repo is the
October 20 edition and the local `out/` build is dated 4 November. The `before/` pages
are therefore captured from the live origin, not from `out/`, so the comparison shows
what readers actually see today.

Consequence for the handoff: the runoff records in the preview (GA/MS 1 December,
LA 12 December) exist only in production copy, not in the audited store. `handoff/README.md`
lists this as the one blocking data task before any of this can ship.

## Production is untouched

- No changes to `app/`, `components/`, `content/`, `public/`, `cloudflare/` or `out/`.
- No deploy, no DNS change, no domain attachment.
- `git status` shows additions under `previews/` and `.work/` only.

## Checks run on 22 Nov 2026

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | pass, 0 warnings |
| `npm run test` | 1 failure, pre-existing: `tests/frontend/state-results.test.mjs` compares rendered meta descriptions in `out/results/al/index.html` with the current `lib/election-night.ts` copy. `out/` is the 4 November build and was deliberately not rebuilt for this preview, so the export is stale. Nothing in this refresh touches that code path. |

Captures were made with headless Chrome at an exact CSS width. Chrome clamps its
own window to 500 px, so the 390 px views are rendered inside a 390 px frame and the
raster is cropped to width; the 1440 px views are direct.

## Notes for reviewers

- Copy, statuses, caveats and official URLs are carried over verbatim from the live
  pages. The refresh changes hierarchy, density and pacing, not claims.
- Two-tap routes are real links, not simulations: `/#runoff-desk` → state guide, and
  each runoff card → its official calendar.
- Easter eggs: press `G` then `A` to jump to Georgia, triple-tap the edition stamp for
  an iris blink, and append `?sources=1` to expand every citation at once.
- `?capture=1` forces all reveal animations to their end state; it exists so
  screenshots are not taken mid-fade.
