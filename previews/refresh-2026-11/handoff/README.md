# Runoff desk refresh — component handoff

Preview-only. Nothing in this folder is imported by the Next.js app, and nothing was
deployed. The two preview pages are static HTML that mirrors the components described
here; the `.tsx` files are staged for `components/` and `lib/`.

---

## 1. What ships where

| Preview artefact | Proposed repo path | Kind |
| --- | --- | --- |
| `after/assets/after.css` | `app/runoff-desk.css`, imported by `app/globals.css` | stylesheet |
| `after/assets/after.js` | `components/runoff-desk/behaviour.ts` (or two small client components) | behaviour |
| `handoff/components/runoff-summary.ts` | `lib/runoff-summary.ts` | types + pure helpers |
| `handoff/components/runoff-card.tsx` | `components/runoff-card.tsx` | server component |
| `handoff/components/source-disclosure.tsx` | `components/source-disclosure.tsx` | server component |
| `handoff/components/state-desk.tsx` | `components/state-desk.tsx` | client component |
| `handoff/components/edition-stamp.tsx` | `components/edition-stamp.tsx` | server component |
| `handoff/components/archive-band.tsx` | `components/archive-band.tsx` | server component |

The components import only `next/link`, `next/navigation` and React types. No new
dependency, no new build step.

---

## 2. Tokens

The palette is the existing one; the refresh adds section accents as **muted tints of
the same family**, never new brand colours.

| Token | Value | Use |
| --- | --- | --- |
| `--cream` | `#f5f4f2` | page |
| `--cream-2` | `#eeebe5` | archive band, tinted sections |
| `--paper` | `#fbfaf8` | cards |
| `--ink` | `#0f1c33` | body |
| `--navy` | `#0f2f66` | primary buttons, results band |
| `--red` | `#b1222f` | one accent per screen: the action that matters |
| `--gold` | `#f0c844` | results hover, forecast rule |
| `--line` | `#d7d4cc` | hairlines |
| `--muted` | `#57607a` | secondary text |
| `--ga` | `#a8542c` | Georgia accent |
| `--ms` | `#4f6b3a` | Mississippi accent |
| `--la` | `#8a6a1f` | Louisiana accent |
| `--results` | `#14505c` | results section (reserved) |
| `--archive` | `#6b7280` | archive tag and stamps |
| `--forecast` | `#8a6a12` | forecast labels |

Type: Fraunces for display and dates, DM Sans for UI and body, system mono for IDs and
check stamps. Display uses `clamp()` so the H1 is 37.6 px at 390 and 73.6 px at 1440.

Radii stay at 2–3 px; shadows are used only on hover and on the state desk.

---

## 3. Component contracts

### `RunoffSummary` (`lib/runoff-summary.ts`)

```ts
type RunoffSummary = {
  state: string; name: string; date: string; accent: 'ga' | 'ms' | 'la';
  kicker: string; conditional: boolean;
  status: string;              // "Registration for this runoff has closed."
  caveat: string;              // eligibility caveat, verbatim from the package
  nextActions: NextAction[];   // ordered editorial sentences, each with an `until` date
  details: { term: string; definition: string }[];
  citations: Citation[];       // id, title, publisher, url, checked
  checkedLabel: string;        // newest check across citations, e.g. "Nov 2"
  guideHref: string; officialHref: string; officialLabel: string;
};
```

`nextApplicableAction(record, today)` returns the first sentence whose `until` has not
passed, falling back to the last. **The function never writes copy** — it selects from
sourced sentences, so a date change can never invent a rule.

`countdownLabel()` returns `9 days out` / `Today` / `Passed`; it takes `today` as an
argument so tests and static renders are deterministic.

### `<RunoffCard record today />`

Server component. Renders date, conditional chip, status + caveat, the next applicable
action, two destinations, and one `SourceDisclosure`. Both destinations are visible
without opening anything: this is what makes the two-tap path true.

### `<SourceDisclosure label checkedLabel citations note? />`

Server component wrapping `<details>`. The checked date is **outside** the disclosure;
IDs, publishers and per-source check dates are inside. Children render above the list
(the deadline definitions in a runoff card, nothing on a state page).

### `<StateDesk states runoffCodes label hint />`

Client component. Searchable combobox: type to filter, `↑`/`↓` to move, `Enter` to open
the guide, `Esc` to close, outside click to dismiss. Routes to `/states/{code}/`.
44 px minimum targets; the input is 56 px tall.

### `<EditionStamp desk checked linkHref linkLabel />`

Server component. The sticky strip that carries the check date. On scroll it gains a
shadow and a slightly denser background (`.is-stuck`).

### `<ArchiveBand tag title intro updatedLabel stats>`

Server component. Recessed surface, dashed archive tag, dated stats. Any November 3
material goes inside it, so it can never read as current instruction.

---

## 4. Page composition

### Home — mobile order (DOM order, not CSS order)

1. edition stamp
2. masthead
3. **state desk** (`.desk` is the first block in the hero; `order: -1` only exists so
   the same DOM works on desktop)
4. eyebrow, H1, dek, coverage links
5. runoff cards (Georgia, Mississippi, Louisiana)
6. results band
7. archive band
8. forecast snapshots
9. FAQ
10. down-ballot
11. footer

At 390 × 844 the state desk, the H1 and the first runoff card are all above the fold.

### Home — desktop

Two columns, `1.06fr / .94fr`. Left: eyebrow, H1, dek, state desk, coverage links.
Right: the runoff desk with three cards. The spent countdown masthead is gone; the
right rail is now the thing people act on.

### Georgia

Breadcrumb → H1 → dek → status strip → three destinations → two-column body
(main 62%, sticky rail 38%) → FAQ → footer.

Inside the body: runoff summary with timeline and the November 2 correction, the
archived November 3 tables (task rows on mobile, tables from 701 px), and the House
outlook labelled **historical forecast · Oct 20, 2026**.

---

## 5. Two-tap paths

| Path | Taps |
| --- | --- |
| Home → Georgia card → official instructions | 1 |
| Home → Georgia card → Georgia guide | 1 |
| Home → state desk → any state guide | 1 (select) + 1 (option) |
| Georgia page → official instructions | 1 |
| Georgia page → results | 1 |

The preview can draw these on screen: append `?tapPath=1` to either after-page, or tick
**Show tap path** in the review hub.

---

## 6. Behaviour and motion

| Effect | Where | Reduced motion |
| --- | --- | --- |
| Scroll progress hairline | every page | kept (it is information, not decoration) |
| Edition strip condenses on scroll | every page | kept, shadow only |
| Section reveal (16 px, 700 ms, 60 ms stagger) | `[data-reveal]` | disabled, content visible immediately |
| Card hover: accent bar 3 → 5 px, 1 px lift | runoff cards, buttons, chips | transform removed |
| Citation stamp rotates in | `details.cite` open | disabled |
| Count-up on archive stats | archive band | disabled |

Easter eggs (all optional, none blocking):

1. Press <kbd>G</kbd> then <kbd>A</kbd> — jumps to the Georgia card and stamps it.
2. Tap the wordmark iris three times — it blinks and says "Hand-checked, not scraped."
3. Add `?sources=1` — every citation list opens at once.
4. Hover the full stop after the sponsorship sentence in the footer.

Remove the easter eggs by deleting section 3 of `after.js`; nothing else depends on it.

---

## 7. Accessibility

- Every interactive target is ≥ 44 px; the state input is 56 px.
- The combobox exposes `role="combobox"`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant`; options are `role="option"` with `aria-selected`.
- Checked dates are text, not colour-only. Status chips pair colour with a word.
- Section accents are decorative rules and labels; body text stays ink on cream.
- Focus rings are 3 px navy with 3 px offset, visible on every control.
- `prefers-reduced-motion` disables reveals, stamps, pulses and smooth scrolling.
- Headings descend H1 → H2 → H3 without skips; the archive band is a landmark with
  `aria-labelledby`.
- No information is hidden behind hover alone.

---

## 8. Data gap to close before implementation

Production content is **ahead of this working copy**. The live home page shows
"Runoff desk · checked November 15, 2026" and re-checked Mississippi and Louisiana
sources (`MS-CALENDAR-20261115`, `LA-DATES`, …), while `content/refresh/content-package.json`
in this checkout still carries the October 20 edition and no November 15 runoff rows.

The preview uses the live copy verbatim, including the November 15 stamps. Before
wiring the components:

1. Merge the November 15 runoff re-check into the audited store, not into the fragments.
2. Add `checkedLabel` and `nextActions` to the runoff records (both are editorial
   fields; neither is derived).
3. Re-run `node scripts/validate-refresh.mjs` and the content-parity gate.
4. Keep the November 2 correction text for Georgia — it is a correction, not a deadline.

---

## 9. QA before hand-off

```powershell
npm run typecheck
npm run lint
npm run test
```

Run on 22 Nov 2026 in this checkout: typecheck passes, lint passes with zero warnings.
`npm run test` has one pre-existing failure — `tests/frontend/state-results.test.mjs`
compares the Alabama meta description rendered in `out/results/al/index.html` (a
4 November build) against current `lib/election-night.ts` copy. `out/` was not rebuilt
for this preview, so that export is stale; nothing here touches the results pipeline.

Then open `previews/refresh-2026-11/index.html` and check:

- 390: state desk first, first runoff card above the fold, no horizontal scroll.
- 1440: hero columns balanced; runoff cards do not overflow their column.
- Tab through: skip link → brand → nav → state input → cards → disclosures → footer.
- Toggle **Show tap path** and confirm both numbered marks sit on real controls.
- `?sources=1` opens every citation list with IDs and check dates.

Screenshots are regenerated with `.work/scripts/shot.mjs` (headless Chrome, exact CSS
width, full page). The review hub reads them from `previews/refresh-2026-11/shots/`.

---

## 10. Production safety

This work touches no route, no data file and no deployment. `out/` was not rebuilt.
The live site still serves the November 15 edition. Any deploy of this refresh needs the
owner's explicit approval for that exact change plus the content-parity gate described
in `AGENTS.md`.
