import type { ReactNode } from 'react';
import Link from 'next/link';
import { pageMetadata } from '@/lib/refresh';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';
import { JumpToState, type StateLookupRecord } from '@/components/jump-to-state';
import { electionStatus, officialResults, officialUpdates, pollClose } from '@/lib/election-night-data';
import { OfficialUpdateLinks } from '@/components/official-updates';
import { clockLabel, dayLabel, pollSourceKey, type PollSource, editionLabels, sortByClose, tagLabels, timestampLabel, zoneLabel, type EditionState } from '@/lib/election-night';

// KEVYN-WRITE: meta title and description naming poll-closing times, official results links and the per-state pages | facts: this page lists 51 poll-closing rows and 51 election-authority results links (content/election-night/*.json); per-state pages at /results/[state]/
export const metadata = { twitter: { card: 'summary_large_image' as const }, ...pageMetadata('2026 election results status: poll closing times and official results', 'State-by-state poll-closing information for the November 3, 2026 election: times where verified, election-office fallbacks elsewhere, and official results links for all 50 states and DC. No live counts or calls here.', '/results/') };

// One sentence per edition state, rendered inside the status banner.
const statusSentence: Record<EditionState, ReactNode> = {
  awaiting_polls: null, // KEVYN-WRITE: awaiting_polls banner sentence: polls have not yet closed; this page lists each state's official closing time and results page | facts: earliest close in content/election-night/poll-close-2026.json; status.json edition_state=awaiting_polls
  election_day: null, // KEVYN-WRITE: election_day banner sentence: polls are open today and close at different times by state; official results come from each state's election authority | facts: first and last closes in poll-close-2026.json (sources per row); official-results.json
  // Facts: last verified close 12:00 a.m. ET Nov 4 (content/election-night/poll-close-2026.json); official-results.json. Owner-approved wording.
  counting: "Election Day was Tuesday, November 3; the last verified poll close was midnight ET on November 4, and final closing times in New Hampshire, North Dakota and western Alaska were not independently verified. Election authorities are counting, and the official results links below are the source for every count.",
  // Facts: conditional_runoffs in content/refresh/content-package.json (GA Dec 1, MS Dec 1, LA Dec 12); runoff sections on /results/[state]/ and /states/[state]/. Owner-approved wording.
  post_election: "Counting and certification continue on each state's own schedule, and the official results links below stay current. Where a state requires a runoff, its page lists the date and registration rules.",
};

const sourceList = (row: { sources: PollSource[] }) => row.sources.map(source => (
  <span key={pollSourceKey(source)} className="block"><a href={source.url} rel="noopener noreferrer">{source.publisher}</a> · retrieved {dayLabel(source.retrieved_at)}</span>
));

const resultsFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Does Midterm Watch publish live 2026 vote counts or race calls?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No live results or election calls are published here. This site has no live vote-count or election-call feed. Its dated pre-election estimates are not results, even after polls close. Consult election authorities for official results.',
      },
    },
    {
      '@type': 'Question',
      name: 'When did polls close across the United States on November 3, 2026?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'November 3, 2026 fell on standard time (ET = UTC-5) under 15 U.S.C. 260a. Verified poll closings began at 6:00 p.m. ET in Indiana and Kentucky and ended at 12:00 a.m. ET on November 4 in Alaska and Hawaii, while New Hampshire, North Dakota, and western Alaska require checking the state election office.',
      },
    },
    {
      '@type': 'Question',
      name: 'What evidence is required for a certified 2026 midterm election result?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Certified status requires the relevant election authority’s official certification document and date. State authorities certify abstracts on their statutory schedules and transmit Certificates of Election ahead of the January 3, 2027 convening of the 120th U.S. Congress.',
      },
    },
  ],
};

export default function Results() {
  const rows = sortByClose(pollClose.rows);
  const results = [...officialResults.rows].sort((a, b) => a.name.localeCompare(b.name));
  const states = results.map(row => [row.state, row.name] as [string, string]);
  const officialByState = new Map(results.map(row => [row.state, row]));
  const lookupRecords: StateLookupRecord[] = rows.map(row => {
    const auth = officialByState.get(row.state);
    return {
      state: row.state,
      name: row.name,
      tag: row.tag,
      closesEt: row.closes.map(close => `${close.et}${close.area && close.area !== 'Statewide' ? ` (${close.area})` : ''}`),
      unverifiedAreas: row.unverified_areas ?? [],
      authority: auth?.authority ?? `${row.name} election office`,
      officialUrl: auth?.url ?? row.election_office_url,
      electionOfficeUrl: row.election_office_url,
      checkedAt: auth?.checked_at ?? row.retrieved_at ?? '',
    };
  });

  const verifiedCount = rows.filter(row => row.tag !== 'UNVERIFIED' && row.tag !== 'CONFLICT').length;
  const unverifiedStates = rows.filter(row => row.tag === 'UNVERIFIED' || row.tag === 'CONFLICT').map(row => row.name).join(', ');
  const waveSummaryRows = [
    { wave: '6:00 p.m. ET', scope: 'Earliest verified closes (first zones in IN and KY)', states: rows.filter(r => r.closes.some(c => c.et === '6:00 p.m. ET')).map(r => r.state).join(', ') },
    { wave: '7:00–7:30 p.m. ET', scope: 'Eastern first full-state closes (including GA, VA, NC, OH)', states: rows.filter(r => r.closes.some(c => c.et === '7:00 p.m. ET' || c.et === '7:30 p.m. ET')).map(r => r.state).join(', ') },
    { wave: '8:00–8:30 p.m. ET', scope: 'Large East Coast and early Central wave (including PA, FL, IL, TX, DC)', states: rows.filter(r => r.closes.some(c => c.et === '8:00 p.m. ET' || c.et === '8:30 p.m. ET')).map(r => r.state).join(', ') },
    { wave: '9:00 p.m. ET', scope: 'Central and Mountain wave (including AZ, CO, MI, NY, WI)', states: rows.filter(r => r.closes.some(c => c.et === '9:00 p.m. ET')).map(r => r.state).join(', ') },
    { wave: '10:00–11:00 p.m. ET', scope: 'Mountain and Pacific wave (including CA, NV, OR, WA)', states: rows.filter(r => r.closes.some(c => c.et === '10:00 p.m. ET' || c.et === '11:00 p.m. ET')).map(r => r.state).join(', ') },
    { wave: '12:00 a.m. ET, Nov. 4', scope: 'Latest verified statewide closes (Alaska and Hawaii)', states: rows.filter(r => r.closes.some(c => c.et === '12:00 a.m. ET, Nov 4')).map(r => r.state).join(', ') },
    { wave: 'Election-office fallback', scope: 'Unverified statewide or local-area closing times (check state authority)', states: `${unverifiedStates}; western Alaska (Aleutian Islands west of 169°30′ W)` },
  ];

  return <>
    <article id="us-midterm-election-results-status" className="mx-auto max-w-5xl px-5 pt-14 lg:px-8">
      <BreadcrumbData name="Result status" path="/results/" />
      <StructuredData value={resultsFaqJsonLd} />
      <header>
        <h1 className="font-serif text-5xl font-bold">Forecasts and results stay separate.</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Last updated: 2026-12-24 · Verified November 3, 2026 poll-closing reference, official state results portals for all 51 jurisdictions, and certification rules ahead of the January 3, 2027 120th Congress seating.</p>
        <div className="mt-7 border-l-4 border-secondary bg-card p-6" data-edition-state={electionStatus.edition_state}>
          <p className="rule-label text-secondary">{`Status: ${editionLabels[electionStatus.edition_state]}`}</p>
          <p className="aeo-bluf mt-2"><strong>No live results or election calls are published here.</strong> This site has no live vote-count or election-call feed. Its dated pre-election estimates are not results, even after polls close. Consult election authorities for official results. {statusSentence[electionStatus.edition_state]}</p>
          <p className="mt-3">Certified winners, where state totals are on file: <Link className="editorial-link font-bold" href="/house/#certified-winners">House</Link> · <Link className="editorial-link font-bold" href="/senate/#certified-winners">Senate</Link> · <Link className="editorial-link font-bold" href="/governors/#certified-winners">Governors</Link></p>
          {/* KEVYN-WRITE: two sentences stating what this site reports (official poll-closing times, links to each election authority's results page, the publication rules below) and what it does not (vote counts, projections, race calls, AP or other licensed results) | facts: content/election-night/*.json; Projected requires a named call provider (table below); out-of-scope list in the Nov 2 results-night task */}
          <p className="mt-3 font-mono text-xs text-muted-foreground">Status updated {timestampLabel(electionStatus.updated_at)}</p>
        </div>
        <aside aria-label="Key facts" className="aeo-key-facts mt-6 border bg-card p-5 text-sm">
          <div className="rule-label text-secondary">Key facts · official results verification</div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li><strong>51 official state &amp; DC links:</strong> Every state and District of Columbia row below links directly to its election authority’s HTTPS results portal; locate local county election offices through <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices</a>.</li>
            <li><strong>Standard time basis:</strong> November 3, 2026 fell on standard time (ET = UTC-5) under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title15/html/USCODE-2023-title15-chap6-subchapIX-sec260a.htm">15 U.S.C. § 260a</a>, with {verifiedCount} jurisdictions carrying verified closing times and explicit election-office fallbacks elsewhere.</li>
            <li><strong>Official certification before seating:</strong> State authorities certify returns and transmit Certificates of Election under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec1a.htm">2 U.S.C. § 1a</a> and <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap2-sec26.htm">2 U.S.C. § 26</a> ahead of the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">January 3, 2027 120th Congress seating</a>.</li>
            <li><strong>Federal agency boundary:</strong> The <a className="editorial-link" href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">Federal Election Commission (FEC)</a> compiles historical federal election statistics after certification but does not report live election results.</li>
          </ul>
        </aside>
        <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-bold"><a className="editorial-link" href="#poll-closing-waves">Closing waves</a><a className="editorial-link" href="#poll-closing">Poll-closing times</a>{officialUpdates.length > 0 && <a className="editorial-link" href="#official-updates">Official updates</a>}<a className="editorial-link" href="#official-results">Official results links</a><a className="editorial-link" href="#publication-states">Result publication states</a><a className="editorial-link" href="#sources">Sources and retrieval dates</a></nav>
      </header>

      <section id="poll-closing-waves" className="refresh-content mt-6">
        <h2>November 3, 2026 poll-closing waves summary</h2>
        <p>Verified November 3, 2026 poll-closing times across the 50 states and the District of Columbia progressed in Eastern Standard Time waves from 6:00 p.m. ET in Indiana and Kentucky through 12:00 a.m. ET on November 4 in Alaska and Hawaii, while New Hampshire, North Dakota, and western Alaska defer directly to state election offices.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Summary of November 3, 2026 poll-closing waves by Eastern Standard Time">
          <table>
            <caption>Summary of November 3, 2026 poll-closing waves in Eastern Standard Time (51 jurisdictions grouped into 7 bands)</caption>
            <thead>
              <tr><th scope="col">Eastern time wave</th><th scope="col">Coverage</th><th scope="col">Jurisdictions</th></tr>
            </thead>
            <tbody>
              {waveSummaryRows.map(item => (
                <tr key={item.wave}>
                  <th scope="row">{item.wave}</th>
                  <td>{item.scope}</td>
                  <td>{item.states}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="publication-states" className="refresh-content mt-6">
        <h2>Result publication states</h2>
        <p>Midterm Watch classifies every election stage strictly by documented primary evidence so pre-election forecasts, unofficial election-night tallies, named media projections, certified state abstracts, and official post-election corrections are never conflated or automatically promoted without verifiable authority records.</p>
        <table><caption>Result publication states</caption><thead><tr><th scope="col">State</th><th scope="col">Required evidence</th></tr></thead><tbody><tr><td>Pre-election snapshot</td><td>Historical reference; forecasts remain labeled estimates.</td></tr><tr><td>Counting</td><td>A dated, named vote-count provider and its coverage and reporting limitations.</td></tr><tr><td>Projected</td><td>A named call provider, source link and exact call time. A forecast alone cannot trigger this state.</td></tr><tr><td>Certified</td><td>The relevant election authority’s certification document and date.</td></tr><tr><td>Corrected</td><td>The earlier claim, corrected value, evidence and correction time.</td></tr></tbody></table>
        <p>These states describe publication requirements. Later results must be added from their evidence; this page does not automatically advance when polls close.</p>
      </section>

      <section id="when-to-use-results-hub" className="refresh-content mt-6">
        <h2>When to use this results hub vs. state election offices</h2>
        <p>Use MidtermWatch.com/results if you need a single verified directory of official state election-authority results portals, November 3 poll-closing times, and dated post-election official document summaries across all 51 jurisdictions. Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need live precinct returns or binding legal certification records.</p>
      </section>
    </article>

    <div className="mx-auto max-w-5xl px-5 pb-14 lg:px-8">
      <section id="poll-closing" className="refresh-content mt-6">
        <h2>Poll-closing times, November 3</h2>
        {/* KEVYN-WRITE: one or two sentences introducing the table: final statewide closing time in local time and Eastern time, sorted by Eastern time, where a state spans two zones the later close is when all its polls have closed | facts: time basis in content/election-night/poll-close-2026.json time_basis (DST ends Nov 1, 2026; ET = UTC-5) with its sources; each row's sources */}
        <p>Times are shown where verified. Where a statewide time or an area’s closing time is unverified or conflicting, check the linked election office. Local closing dates are November 3; Eastern times after midnight are labeled November 4.</p>
        <JumpToState options={states} prefix="close-" label="Jump to a state" records={lookupRecords} />
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Poll-closing times by state, sorted by Eastern time"><table><caption>Poll-closing information for the November 3, 2026 election, earliest verified Eastern time first</caption>
          <thead><tr><th scope="col">State</th><th scope="col">Polls close (local)</th><th scope="col">Eastern time</th><th scope="col">Source</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.state} id={`close-${row.state.toLowerCase()}`} tabIndex={-1} data-tag={row.tag}>
            <th scope="row"><Link href={`/results/${row.state.toLowerCase()}/`}>{row.name}</Link></th>
            {row.tag === 'UNVERIFIED' || row.tag === 'CONFLICT'
              ? <td colSpan={2}><a href={row.election_office_url} rel="noopener noreferrer">{`Check the ${row.name} election office`}</a></td>
              : <><td>{row.closes.map((close, index) => <span key={close.zone + close.area} className="block">{`${clockLabel(close.local_time)} ${zoneLabel(close.zone)}`}{index === row.closes.length - 1 && row.closes.length > 1 && !row.unverified_areas?.length && <strong className="block text-xs">All polls closed</strong>}</span>)}
                  {row.unverified_areas?.map(area => <span key={area} className="mt-1 block text-xs">{`${area}: `}<a href={row.election_office_url} rel="noopener noreferrer">{`Check the ${row.name} election office`}</a></span>)}</td>
                <td>{row.closes.map(close => <span key={close.zone + close.area} className="block">{close.et}</span>)}</td></>}
            <td><span className="block text-xs font-bold">{tagLabels[row.tag]}</span>{sourceList(row)}</td>
          </tr>)}</tbody></table></div>
        {/* KEVYN-WRITE: one sentence explaining rows that say "Check the [state] election office": no single official statewide closing time could be confirmed for that state or area before publication | facts: New Hampshire, RSA 659:4 sets only an earliest close of 7 p.m. (https://gc.nh.gov/rsa/html/LXIII/659/659-4.htm); Alaska's Aleutian Islands west of 169°30′ W are in the Hawaii-Aleutian zone (49 CFR 71.12, https://www.ecfr.gov/current/title-49/subtitle-A/part-71/section-71.12) and no official page stated their close; rows tagged UNVERIFIED or with unverified_areas in content/election-night/poll-close-2026.json */}
      </section>

      {/* Dated official documents (corrected returns, completed recounts, certifications) for covered contests; detail on each state page | facts: content/election-night/official-updates.json */}
      <OfficialUpdateLinks events={officialUpdates} heading="Official updates recorded since Election Day" />

      <section id="official-results" className="refresh-content mt-6">
        <h2>Official results links</h2>
        {/* KEVYN-WRITE: each state name links its per-state results page (closing times and the authority link); each outbound link opens the election authority's own results page; a page marked pending was the authority's results landing page when checked because its 2026 general page was not yet posted | facts: content/election-night/official-results.json (final URL after redirects, HTTP status, checked_at per row); /results/[state]/ routes */}
        <p className="mt-2">Each state name opens its per-state results page; the third column opens the election authority directly.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Official election results pages by state"><table><caption>Election authority results pages, with the date each link was last checked</caption>
          <thead><tr><th scope="col">State</th><th scope="col">Election authority</th><th scope="col">Results page</th></tr></thead>
          <tbody>{results.map(row => <tr key={row.state} id={`results-${row.state.toLowerCase()}`} data-pending={row.pending}>
            <th scope="row"><Link href={`/results/${row.state.toLowerCase()}/`}>{row.name}</Link></th><td>{row.authority}</td>
            <td><a href={row.url} rel="noopener noreferrer">{new URL(row.url).hostname}</a>{row.pending && <span className="block text-xs font-bold">2026 results page pending</span>}<span className="block text-xs">checked {dayLabel(row.checked_at)}</span></td>
          </tr>)}</tbody></table></div>
      </section>

      <section id="sources" className="refresh-content mt-6">
        <h2>Sources and retrieval dates</h2>
        {/* KEVYN-WRITE: one sentence saying every closing time and results link below was opened at its official source on the date shown | facts: retrieved_at / checked_at fields in content/election-night/poll-close-2026.json and official-results.json */}
        <h3>Time basis</h3>
        <ul className="sources">{pollClose.time_basis.sources.map(source => <li key={source.url}><a href={source.url} rel="noopener noreferrer">{source.publisher}</a> · retrieved {dayLabel(source.retrieved_at)}</li>)}</ul>
        <h3>By state</h3>
        <ul className="sources">{results.map(result => {
          const row = pollClose.rows.find(item => item.state === result.state);
          return <li key={result.state} className="mt-2"><strong>{result.name}.</strong> Poll closing: {row?.sources.length ? sourceList(row) : <a href={row?.election_office_url} rel="noopener noreferrer">election office</a>} Official results: <a href={result.url} rel="noopener noreferrer">{result.authority}</a> · checked {dayLabel(result.checked_at)}</li>;
        })}</ul>
      </section>
    </div>
  </>;
}
