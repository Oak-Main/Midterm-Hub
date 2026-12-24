import Link from 'next/link';
import { candidateLabel, resultSources, updateHref, voteLabel, type CertifiedResult, type ResultOffice } from '@/lib/certified-results';
import { certifiedFor, certifiedWithoutTotalsFor, governorNote } from '@/lib/certified-results-data';
import { dayLabel, type OfficialUpdateEvent } from '@/lib/election-night';
import { officialResults } from '@/lib/election-night-data';
import { refresh } from '@/lib/refresh';

// Winners appear only where lib/certified-results.ts read them from a state
// certification with vote totals. Every other contest says what is missing and
// links the state's own results; nothing falls back to a forecast.

const actLabel = (event: OfficialUpdateEvent) => event.kind === 'official_canvass' ? 'Official canvass' : 'Certified';
const actDate = (event: OfficialUpdateEvent) => event.dates.certified ? dayLabel(event.dates.certified) : null;
const districtOrder = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
const stateResults = (state: string) => officialResults.rows.find(row => row.state === state)!;

function StateResultsLink({ state }: { state: string }) {
  const row = stateResults(state);
  return <a href={row.url} rel="noopener noreferrer">Open the official {row.name} results</a>;
}

/** The answer at the top of a House race page: who won, by how much, and the state document that says so. */
export function RaceResult({ office, raceKey, state }: { office: ResultOffice; raceKey: string; state: string }) {
  const result = certifiedFor(office, raceKey);
  if (!result) {
    const pending = certifiedWithoutTotalsFor(office, raceKey);
    return <section id="result" data-result={pending ? 'certified-without-totals' : 'not-on-file'} className="refresh-content mt-7 border-l-4 border-secondary bg-card p-6" aria-labelledby="result-heading">
      <p className="rule-label text-secondary">November 3, 2026 result</p>
      <h2 id="result-heading" style={{ marginTop: '.5rem' }}>{pending ? 'Certified, but the vote totals are not on file here yet' : 'No certified result on file here yet'}</h2>
      <p>{pending
        ? <>{pending.event.status}. This page names a winner once the certified totals are on file. See <Link href={updateHref(pending.event)}>the certification record</Link>.</>
        : <>This page names a winner only from a state certification with vote totals, and none is on file here for {raceKey}. That does not mean the race is undecided.</>}</p>
      <p><strong><StateResultsLink state={state} /></strong></p>
    </section>;
  }
  const { winner, candidates, margin, event, countNote } = result;
  const date = actDate(event);
  return <section id="result" data-result="certified" className="refresh-content mt-7 border-l-4 border-secondary bg-card p-6" aria-labelledby="result-heading">
    <p className="rule-label text-secondary">{event.kind === 'official_canvass' ? 'Official canvass' : 'Certified result'} · November 3, 2026</p>
    <h2 id="result-heading" style={{ marginTop: '.5rem', fontSize: '2.2rem' }}>{candidateLabel(winner)} won</h2>
    <p className="text-lg">{voteLabel(winner.votes)} votes{margin === null ? '' : `, ${voteLabel(margin)} more than ${candidates.filter(row => row.name !== 'Write-ins')[1].name}`}. {event.kind === 'official_canvass' ? 'Canvassed' : 'Certified'} by: {event.authority}{date ? `, ${date}` : ''}.</p>
    <table className="max-w-xl">
      <caption>Votes in the state record</caption>
      <thead><tr><th scope="col">Candidate</th><th scope="col" style={{ textAlign: 'right' }}>Votes</th></tr></thead>
      <tbody>{candidates.map(row => <tr key={row.name}><td>{row === winner ? <strong>{candidateLabel(row)} · won</strong> : candidateLabel(row)}{row.writeIn && row.name !== 'Write-ins' ? ' · write-in' : ''}</td><td className="tabular-nums" style={{ textAlign: 'right' }}>{voteLabel(row.votes)}</td></tr>)}</tbody>
    </table>
    {countNote && <p>{countNote}</p>}
    <p>{date ? '' : 'The cited record does not state a certification date. '}Some records list only the leading candidates, so shares are not calculated. The state document has the full count.</p>
    <p><strong>State documents:</strong></p>
    <ul className="list-disc pl-6">{resultSources(result).map(source => <li key={source.url}><a href={source.url} rel="noopener noreferrer">{source.title}</a> · {source.publisher}</li>)}</ul>
    <p><Link href={updateHref(event)}>Full certification record and notes</Link></p>
  </section>;
}

function ResultRow({ result, label }: { result: CertifiedResult; label: string }) {
  const [source] = resultSources(result);
  const note = result.office === 'governors' ? governorNote(result.state) : null;
  return <tr data-result-row={result.key}>
    <th scope="row">{result.office === 'house' ? <Link href={`/house/${result.key.toLowerCase()}/`}>{label}</Link> : label}</th>
    <td><strong>{candidateLabel(result.winner)}</strong>{result.countNote && <span className="block text-xs">{result.countNote}</span>}{note && <span className="block text-xs">{note}</span>}</td>
    <td className="tabular-nums">{voteLabel(result.winner.votes)}</td>
    <td className="tabular-nums">{result.margin === null ? 'No other candidate listed' : voteLabel(result.margin)}</td>
    <td><a href={source.url} rel="noopener noreferrer">{actLabel(result.event)}{actDate(result.event) ? ` ${actDate(result.event)}` : ''}</a> · <Link href={updateHref(result.event)}>record</Link></td>
  </tr>;
}

function ResultTable({ caption, rows }: { caption: string; rows: { result: CertifiedResult; label: string }[] }) {
  return <div className="table-wrap" role="region" tabIndex={0} aria-label={caption}><table>
    <caption>{caption}</caption>
    <thead><tr><th scope="col">Contest</th><th scope="col">Winner</th><th scope="col">Votes</th><th scope="col">Margin (votes)</th><th scope="col">State document</th></tr></thead>
    <tbody>{rows.map(row => <ResultRow key={row.result.key} {...row} />)}</tbody>
  </table></div>;
}

const officeNames: Record<ResultOffice, string> = { house: 'House', senate: 'Senate', governors: 'governor' };

/** Certified winners at the top of /house/, /senate/ and /governors/. */
export function CertifiedWinners({ office }: { office: ResultOffice }) {
  const races = office === 'house' ? refresh.house_races.map(row => ({ key: row.district, state: row.state, name: row.state_name }))
    : (office === 'senate' ? refresh.senate_ratings : refresh.governor_ratings).map(row => ({ key: row.state, state: row.state, name: row.name }));
  const certified = races.flatMap(race => { const result = certifiedFor(office, race.key); return result ? [{ ...race, result }] : []; });
  const withoutTotals = races.filter(race => certifiedWithoutTotalsFor(office, race.key));
  const missing = races.filter(race => !certifiedFor(office, race.key) && !certifiedWithoutTotalsFor(office, race.key));
  const byState = [...new Map(races.map(race => [race.state, race.name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const stateLinks = (rows: typeof races) => byState.filter(([state]) => rows.some(row => row.state === state)).map(([state, name], index) => {
    const count = rows.filter(row => row.state === state).length;
    return <span key={state}>{index > 0 && ', '}<Link href={`/results/${state.toLowerCase()}/`}>{name}</Link>{office === 'house' && ` (${count})`}</span>;
  });
  return <section id="certified-winners" className="refresh-content mt-8" aria-labelledby="certified-winners-heading">
    <h2 id="certified-winners-heading">Certified winners</h2>
    <p><strong>{certified.length} of {races.length} {officeNames[office]} contests</strong> have certified vote totals on file here. Each winner below comes from a state certification or official canvass, linked in the last column. A contest without those totals shows no winner, whatever the forecasts said.</p>
    {office === 'house'
      ? byState.map(([state, name]) => {
        const rows = certified.filter(race => race.state === state).sort((a, b) => districtOrder(a.key, b.key));
        return rows.length > 0 && <details key={state}><summary>{name} · {rows.length} certified {rows.length === 1 ? 'winner' : 'winners'}</summary><ResultTable caption={`${name} U.S. House winners, November 3, 2026`} rows={rows.map(({ result, key }) => ({ result, label: key }))} /></details>;
      })
      : <ResultTable caption={`2026 ${officeNames[office]} winners from state certifications`} rows={certified.sort((a, b) => a.name.localeCompare(b.name)).map(({ result, name }) => ({ result, label: name }))} />}
    {withoutTotals.length > 0 && <p><strong>Certified, totals not on file here yet:</strong> {stateLinks(withoutTotals)}.</p>}
    {missing.length > 0 && <p><strong>No certified result on file here yet:</strong> {stateLinks(missing)}. This does not mean these contests are undecided. Each link opens that state’s official results source.</p>}
  </section>;
}
