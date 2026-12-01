/**
 * Runoff summary contract for the runoff desk refresh.
 *
 * Staged for `lib/runoff-summary.ts`. No runtime dependency on the preview:
 * the shapes below are what `content/refresh/content-package.json` already
 * carries, plus the two fields the desk needs (checkedLabel, nextActions).
 *
 * Copy is never generated here. `nextActions` is an ordered list of editorial
 * sentences, each valid until a date, so the component can pick the sentence
 * that applies without inventing a legal claim.
 */

export type RunoffAccent = 'ga' | 'ms' | 'la';

export type Citation = {
  /** Stable source id, e.g. GA-SOS-2026-RUNOFF. */
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** ISO date the source was last checked. Never the retrieved-on date of a different row. */
  checked: string;
};

export type NextAction = {
  /** ISO date this sentence stops applying (inclusive). */
  until: string;
  /** One sentence, sourced from the same package as the deadlines. */
  body: string;
};

export type RunoffDetail = { term: string; definition: string };

export type RunoffSummary = {
  state: string;
  name: string;
  /** ISO election date. */
  date: string;
  accent: RunoffAccent;
  kicker: string;
  conditional: boolean;
  /** Short status line, e.g. "Registration for this runoff has closed." */
  status: string;
  /** Eligibility caveat. Kept verbatim from the sourced record. */
  caveat: string;
  nextActions: NextAction[];
  details: RunoffDetail[];
  citations: Citation[];
  /** Display label for the newest check across citations, e.g. "Nov 2". */
  checkedLabel: string;
  guideHref: string;
  officialHref: string;
  /** Accessible name for the official destination. */
  officialLabel: string;
};

/** Today as a local calendar date in ISO form (no timezone drift). */
export function localIsoDate(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * The next applicable action for a reader on `today`.
 * Returns the first sentence whose window has not closed; falls back to the
 * last sentence so the card never renders empty.
 */
export function nextApplicableAction(record: RunoffSummary, today: string = localIsoDate()): NextAction | null {
  if (record.nextActions.length === 0) return null;
  const applicable = record.nextActions.find(action => action.until >= today);
  return applicable ?? record.nextActions[record.nextActions.length - 1];
}

/** Whole days between today and the runoff date; negative once it has passed. */
export function daysUntil(date: string, today: string = localIsoDate()): number {
  const target = new Date(`${date}T12:00:00`);
  const from = new Date(`${today}T12:00:00`);
  return Math.round((target.getTime() - from.getTime()) / 86_400_000);
}

/** "9 days out" / "Today" / "Passed" — the caption beside the date. */
export function countdownLabel(date: string, today: string = localIsoDate()): string {
  const days = daysUntil(date, today);
  if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'} out`;
  if (days === 0) return 'Today';
  return 'Passed';
}
