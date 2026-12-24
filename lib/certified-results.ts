import type { OfficialUpdateContest, OfficialUpdateEvent } from './election-night.ts';

// Certified winners for race pages. Everything here is read from
// content/election-night/official-updates.json: a contest gets a result only
// when a state certification (or official canvass) of the full contest carries
// vote totals. No forecast, media call, local return or unofficial count can
// produce a winner, and a record that cannot be read safely fails the build.

export type ResultOffice = 'house' | 'senate' | 'governors';
export type CertifiedCandidate = { name: string; party: string | null; votes: number; writeIn: boolean };
export type CertifiedResult = {
  office: ResultOffice; state: string;
  /** "WY-AL" for a House district, otherwise the state code. */
  key: string;
  candidates: CertifiedCandidate[]; winner: CertifiedCandidate; margin: number | null;
  /** Set when the stored figures are ranked-choice figures, so they are not read as an ordinary count. */
  countNote: string | null;
  event: OfficialUpdateEvent; contest: OfficialUpdateContest;
};
/** A full-contest certification on file without vote totals; it never names a winner. */
export type CertifiedWithoutTotals = { office: ResultOffice; state: string; key: string; event: OfficialUpdateEvent; contest: OfficialUpdateContest };
export type KnownCandidate = { record_name: string; name: string; party: string | null };
export type StatewideCandidates = Record<'senate' | 'governors', Record<string, KnownCandidate[]>>;
export type HouseCandidates = { district: string; featured_candidates: { name: string; party: string; source_name_variant?: string | null }[] };

const RESULT_KINDS: readonly string[] = ['certification', 'amended_certification', 'official_canvass'];
const PARTY_NAMES: Record<string, string> = {
  D: 'D', DEM: 'D', DFL: 'D', R: 'R', REP: 'R', L: 'Libertarian', Libertarian: 'Libertarian', G: 'Green', Green: 'Green',
  PG: 'Pacific Green', 'Pacific Green': 'Pacific Green', P: 'Progressive', I: 'Independent', N: 'Nonpartisan',
};
const TOTAL = /\d{1,3}(?:,\d{3})+|\d+/;
const ENTRY = new RegExp(`^(.+?)\\s+(${TOTAL.source})(?:\\s+\\(\\d+(?:\\.\\d+)?%\\))?$`);
const number = (text: string) => Number(text.replaceAll(',', ''));

/** Splits the recorded totals into candidates; returns null when the record carries none. Throws on anything it cannot read in full. */
export function parseTotals(after: string | null): { entries: { name: string; party: string | null; votes: number; writeIn: boolean }[]; margin: number | null } | null {
  if (!after || !/\d/.test(after)) return null;
  let text = after.trim();
  let margin: number | null = null;
  const stated = /\s*\((\d[\d,]*)-vote margin(?: between the named candidates)?\)$/.exec(text) ?? /\.\s+[^.;·]+ led by (\d[\d,]*) votes\.$/.exec(text);
  if (stated) { margin = number(stated[1]); text = text.slice(0, stated.index); }
  let total: number | null = null;
  const sum = /;\s*total (\d[\d,]*)$/.exec(text);
  if (sum) { total = number(sum[1]); text = text.slice(0, sum.index); }
  // Alabama separates candidates with ", " after a total; names such as "Olszewski, Jr." have no total before the comma.
  let writeInSection = false;
  const entries = text.split(/\s*[;·]\s*|(?<=\d),\s+(?=\D)/).map(part => {
    const section = /^write-ins? \([^)]*\):\s*/i.exec(part);
    if (section) writeInSection = true;
    const match = ENTRY.exec(section ? part.slice(section[0].length) : part);
    if (!match) throw new Error(`Unreadable certified total "${part}" in "${after}"`);
    const suffix = /^(.*\S)\s+\(([^()]+)\)$/.exec(match[1]);
    const party = suffix ? PARTY_NAMES[suffix[2]] : null;
    if (suffix && !party) throw new Error(`Unknown party "${suffix[2]}" in "${after}"`);
    const writeIn = writeInSection || /^write-ins?$/i.test(match[1]);
    return { name: /^write-ins?$/i.test(match[1]) ? 'Write-ins' : suffix ? suffix[1] : match[1], party, votes: number(match[2]), writeIn };
  });
  if (total !== null && entries.reduce((value, row) => value + row.votes, 0) !== total) throw new Error(`Certified totals do not add up in "${after}"`);
  return { entries, margin };
}

const words = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[“"(][^”")]*[”")]/g, ' ').replace(/[^a-z\s-]/g, '').split(/\s+/)
  .filter(word => word && !['jr', 'sr', 'ii', 'iii', 'iv'].includes(word));
const surname = (name: string) => words(name).at(-1) ?? '';

/** Full names listed in the record itself, for records whose totals use surnames only. */
const listedNames = (contest: OfficialUpdateContest) => contest.candidates.split(/\s*;\s*|\s+and\s+|,\s+(?!Jr|Sr)/).map(name => name.replace(/\s+\([^()]*\)$/, '').trim());

function houseCandidate(entry: { name: string; party: string | null; votes: number; writeIn: boolean }, contest: OfficialUpdateContest, race: HouseCandidates | undefined): CertifiedCandidate {
  if (entry.name === 'Write-ins') return entry;
  const listed = entry.name.includes(' ') ? [] : listedNames(contest).filter(name => surname(name) === surname(entry.name));
  const name = listed.length === 1 ? listed[0] : entry.name;
  const known = (race?.featured_candidates ?? []).filter(row => surname(row.name) === surname(name) || (row.source_name_variant && surname(row.source_name_variant) === surname(name)));
  const knownParty = known.length === 1 ? PARTY_NAMES[known[0].party] ?? null : null;
  if (entry.party && knownParty && entry.party !== knownParty) throw new Error(`${contest.contest}: ${name} is ${entry.party} in the certified record and ${knownParty} in the race list`);
  return { ...entry, name, party: entry.party ?? knownParty };
}

function statewideCandidate(entry: { name: string; party: string | null; votes: number; writeIn: boolean }, known: readonly KnownCandidate[] | undefined, where: string): CertifiedCandidate {
  if (entry.writeIn) return entry;
  const row = known?.find(item => item.record_name === entry.name);
  if (!row) throw new Error(`${where}: "${entry.name}" is missing from statewide-candidates.json`);
  const party = row.party ? PARTY_NAMES[row.party] ?? row.party : null;
  if (entry.party && entry.party !== party) throw new Error(`${where}: ${row.name} is ${entry.party} in the certified record and ${party} in statewide-candidates.json`);
  return { ...entry, name: row.name, party };
}

function officeOf(contest: OfficialUpdateContest): ResultOffice | null {
  if (contest.race_path?.startsWith('/house/')) return 'house';
  // DC's delegate contest is on /house/ without a race page; it is not one of the 435 districts.
  if (contest.coverage_path === '/senate/') return 'senate';
  return contest.coverage_path === '/governors/' ? 'governors' : null;
}

export function certifiedResults(events: readonly OfficialUpdateEvent[], house: readonly HouseCandidates[], statewide: StatewideCandidates): { results: CertifiedResult[]; withoutTotals: CertifiedWithoutTotals[] } {
  const results = new Map<string, CertifiedResult>();
  const without = new Map<string, CertifiedWithoutTotals>();
  const withdrawn = new Set<string>();
  // Oldest act first, so a later certification replaces an earlier one and a withdrawal removes it.
  const ordered = [...events].sort((a, b) => a.id.slice(3, 13).localeCompare(b.id.slice(3, 13)) || a.id.localeCompare(b.id));
  for (const event of ordered) for (const contest of event.contests) {
    const office = officeOf(contest);
    if (!office || contest.scope_kind !== 'full_contest') continue;
    const key = office === 'house' ? contest.race_path!.slice(7, -1).toUpperCase() : event.state;
    const id = `${office}:${key}`;
    if (event.kind === 'withdrawn_certification') { results.delete(id); without.delete(id); withdrawn.add(id); continue; }
    if (!RESULT_KINDS.includes(event.kind)) continue;
    withdrawn.delete(id);
    const parsed = parseTotals(contest.after);
    if (!parsed) {
      // An amended certification without figures leaves the certified totals already on file in place.
      if (!results.has(id)) without.set(id, { office, state: event.state, key, event, contest });
      continue;
    }
    const where = `${event.id}, ${contest.contest}`;
    const race = house.find(row => row.district === key);
    const candidates = parsed.entries.map(entry => office === 'house' ? houseCandidate(entry, contest, race) : statewideCandidate(entry, statewide[office][event.state], where))
      .sort((a, b) => b.votes - a.votes);
    const named = candidates.filter(row => row.name !== 'Write-ins');
    const [winner, second] = named;
    if (!winner || winner.writeIn || second?.votes === winner.votes) throw new Error(`${where}: no single certified leader`);
    const margin = second ? winner.votes - second.votes : null;
    if (parsed.margin !== null && parsed.margin !== margin) throw new Error(`${where}: stated margin ${parsed.margin} is not ${margin}`);
    // Alaska elects by ranked choice: first choices decide a contest only with a majority.
    const finalRound = /final ranked-choice round/i.test(contest.scope);
    const firstChoice = /first-choice/i.test(contest.scope);
    if (firstChoice && winner.votes * 2 <= candidates.reduce((sum, row) => sum + row.votes, 0)) throw new Error(`${where}: first-choice totals without a majority do not name a winner`);
    results.set(id, { office, state: event.state, key, candidates, winner, margin, event, contest,
      countNote: finalRound ? 'Votes shown are from the final ranked-choice round.' : firstChoice ? 'Votes shown are first choices. The winner had a majority, so no ranked-choice transfers were needed.' : null });
    without.delete(id);
  }
  return { results: [...results.values()], withoutTotals: [...without.values()].filter(row => !withdrawn.has(`${row.office}:${row.key}`)) };
}

export const candidateLabel = (candidate: CertifiedCandidate) => candidate.party ? `${candidate.name} (${candidate.party})` : candidate.name;
export const voteLabel = (votes: number) => votes.toLocaleString('en-US');
export const updateHref = (event: OfficialUpdateEvent) => `/results/${event.state.toLowerCase()}/#update-${event.id.toLowerCase()}`;

const DISTRICT_WORDS = ['', 'one', 'two', 'three', 'four'];
const OTHER_CONTESTS = /supreme court|state (?:senate|house)|^(?:senate|house) district|machine recount|county canvassing board|attorney general|voter turnout/i;
const OTHER_OFFICES: Record<ResultOffice, RegExp> = {
  house: /(?:u\.s\.|united states) senate|governor|statewide office/i,
  senate: /house of representatives|u\.s\. house|u\.s\. representative|governor|statewide office/i,
  governors: /house of representatives|u\.s\. house|u\.s\. representative|(?:u\.s\.|united states) senate|federal returns|federal results/i,
};
/** The cited state documents that cover this contest, leaving out the ones for other offices and districts. */
export function resultSources({ office, key, event }: Pick<CertifiedResult, 'office' | 'key' | 'event'>) {
  const district = office === 'house' ? DISTRICT_WORDS[Number(key.split('-')[1])] : undefined;
  const matching = event.sources.filter(({ title }) => {
    if (OTHER_CONTESTS.test(title) || OTHER_OFFICES[office].test(title)) return false;
    const named = /house of representatives, district (\w+)/i.exec(title);
    return !named || named[1].toLowerCase() === district;
  });
  return matching.length ? matching : event.sources;
}
