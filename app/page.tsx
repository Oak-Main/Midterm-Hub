import Link from 'next/link';
import { DeadlineBoard } from '@/components/data-art';
import { StateSelector } from '@/components/state-selector';
import { EditionNote } from '@/components/edition-note';
import { ForecastUpdate } from '@/components/forecast-update';
import { RunoffDesk, runoffDeskCards } from '@/components/runoff-desk';
import { RefreshContent } from '@/components/refresh-content';
import { StructuredData } from '@/components/structured-data';
import { canonicalOrigin, downBallotSections, pageMetadata, refresh, refreshHtml } from '@/lib/refresh';
import { electionStatus } from '@/lib/election-night-data';
import { editionLabels, timestampLabel, type EditionState } from '@/lib/election-night';
import { ElectionDayFaq, homeFaqSchemaItems } from '@/components/election-day-faq';

// Lead of the Election Day block (the meta description is separate below); keyed off
// status.json like the /results/ banner. The home page is unchanged from
// counting to post_election (docs/RESULTS-NIGHT.md, flip 3).
const beforeCloseLead = 'Election Day is Tuesday, November 3, 2026. Polls close starting 6 PM ET tonight — live results begin ~8 PM ET.';
// Facts: last verified close 12:00 a.m. ET Nov 4 (content/election-night/poll-close-2026.json); official results links (official-results.json); this site reports no counts or calls. Worded to hold for both counting and post_election.
const afterCloseLead = 'Election Day was Tuesday, November 3. The last verified poll close was midnight ET on November 4; final closing times in New Hampshire, North Dakota and western Alaska were not independently verified. Find each state’s official results page here. House, Senate and governor pages name the winner where certified state totals are on file. Midterm Watch makes no calls of its own.';
// Meta description for the same states, kept under the 160-character snippet budget (tests/test_site_regressions.py).
const afterCloseDescription = 'Election Day was Nov 3; last verified poll close midnight ET Nov 4 (NH, ND, western Alaska unverified). Official results links — certified winners where on file.';
const leadSentence: Record<EditionState, string> = { awaiting_polls: beforeCloseLead, election_day: beforeCloseLead, counting: afterCloseLead, post_election: afterCloseLead };
const lead = leadSentence[electionStatus.edition_state];

// Runoff-first edition (docs/runoff-desk-2026-11-15.md). Facts: conditional_runoffs in
// content/refresh/content-package.json, checked 2026-11-15 (LA, MS) and 2026-11-02 (GA).
// Keep the static metadata dated and review it after the December 12 election.
// After December 12 (SU-3, 2026-12-13): the next dated item is the 120th Congress's first day,
// January 3, 2027 under the 20th Amendment, Section 2 (constitution.congress.gov), unless Congress sets another day by law.
const runoffDescription = 'Louisiana voted Dec. 12; the Secretary of State posts the official results. Under the 20th Amendment, the 120th Congress begins at noon on Jan. 3, 2027.';
const descriptionFor: Record<EditionState, string> = { awaiting_polls: beforeCloseLead, election_day: beforeCloseLead, counting: afterCloseDescription, post_election: runoffDescription };
const description = descriptionFor[electionStatus.edition_state];

const title = 'The 120th Congress Begins Jan. 3, 2027';
// The layout's title template skips the root page, so the suffix is written out.
export const metadata = { ...pageMetadata(title, description, '/'), title: { absolute: `${title} · Midterm Watch` } };
const civilDate = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
// One Event per runoff: date, state and state guide only (no performer or organizer).
const runoffEvents = runoffDeskCards.map(card => ({
  '@type': 'Event', name: `${card.electionName}${card.conditional ? ' (if required)' : ''}, ${card.name}, ${civilDate(card.date)}`, startDate: card.date,
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: { '@type': 'Place', name: card.name, address: { '@type': 'PostalAddress', addressRegion: card.state, addressCountry: 'US' } },
  url: canonicalOrigin + card.guideHref,
}));
const homeFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: homeFaqSchemaItems.map(item => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};
// The hero's masthead after the last runoff; the Louisiana caption is replaced by the desk.
const mastheadCaption = 'The calendar date does not indicate whether polls are open. Check your state guide for voting windows, eligibility and local hours.';
export default function Home() {
  return <article id="midterm-watch-home">
    <StructuredData value={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Midterm Watch', url: canonicalOrigin + '/', description: 'A source-linked reference for the 2026 US midterm elections, covering 435 House races, 35 Senate contests, 36 governor races, 51 state/DC voting guides, and official state results links.', publisher: { '@type': 'Organization', name: 'Oak and Main Developers LLC', url: canonicalOrigin + '/' } }} />
    <StructuredData value={{ '@context': 'https://schema.org', '@graph': runoffEvents }} />
    <StructuredData value={homeFaqJsonLd} />
    <header className="border-b">
      <div className="mx-auto grid max-w-[100rem] md:grid-cols-[1.08fr_.92fr]">
        {/* The runoff desk beside it is taller than this column, so the text stays in view on wide screens. */}
        <div className="paper-grid px-5 py-16 md:px-10 md:py-24 xl:pl-[max(2rem,calc((100vw-80rem)/2))]"><div className="flex flex-col gap-7 md:sticky md:top-10">
          <p className="rule-label">The 2026 midterms · after the Louisiana runoffs</p><h1 className="text-balance font-serif text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">Every race.<br />Every deadline.<br />Follow the sources.</h1>
          <p className="aeo-bluf max-w-2xl text-lg text-muted-foreground">
            <strong>Next: under the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">20th Amendment</a>, the 120th Congress begins at noon on Sunday, January 3, 2027, unless Congress sets a different day by law.</strong>
            {' '}Louisiana’s December 12 election included U.S. House runoffs in the 5th and 6th Congressional Districts; <a className="editorial-link" href="https://voterportal.sos.la.gov/Graphical">the Secretary of State posts the official results</a>.
            {' '}Track all 435 House races, compare election forecasts, and find the voting rules that apply to your state and method.
          </p><div className="max-w-lg"><StateSelector /></div>
          <nav aria-label="Election coverage" className="flex flex-wrap gap-5 font-bold"><Link className="editorial-link" href="/house/">House</Link><Link className="editorial-link" href="/senate/">Senate</Link><Link className="editorial-link" href="/governors/">Governors</Link><Link className="editorial-link" href="/down-ballot/">Down-ballot</Link><Link className="editorial-link" href="/results/">Results</Link></nav>
          <p className="font-mono text-xs text-muted-foreground">Last updated: 2026-12-24 · Post-runoff status ahead of the January 3, 2027 convening of the 120th U.S. Congress.</p>
        </div></div>
        <RunoffDesk editionState={electionStatus.edition_state} mastheadCaption={mastheadCaption} />
      </div>
      <aside aria-label="Key facts" className="aeo-key-facts border-t bg-card">
        <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
          <div className="rule-label text-secondary">Key facts · primary sources</div>
          <ul className="mt-3 grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
            <li><strong>120th Congress seating:</strong> The 120th U.S. Congress convenes at 12:00 PM EST on Sunday, January 3, 2027 under the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">U.S. Constitution, 20th Amendment, Section 2</a>, unless Congress appoints a different day by law.</li>
            <li><strong>Federal election date:</strong> The 2026 U.S. midterm general election for all 435 House seats and 35 Senate seats was held Tuesday, November 3, 2026 under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a> and <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec1.htm">2 U.S.C. § 1</a>.</li>
            <li><strong>Louisiana Dec. 12 runoffs:</strong> Official returns for Louisiana’s December 12, 2026 U.S. House runoffs are posted by the <a className="editorial-link" href="https://voterportal.sos.la.gov/Graphical">Louisiana Secretary of State</a>.</li>
            <li><strong>Official certification &amp; credentials:</strong> State authorities certify election abstracts and transmit Certificates of Election to the <a className="editorial-link" href="https://clerk.house.gov/">Clerk of the U.S. House</a> and the <a className="editorial-link" href="https://www.senate.gov/about/officers-staff/secretary-of-the-senate.htm">Secretary of the U.S. Senate</a>; the <a className="editorial-link" href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">FEC</a> does not report live results.</li>
          </ul>
        </div>
      </aside>
    </header>
    <section id="election-day-results-status" className="border-b"><div className="mx-auto max-w-7xl px-5 py-10 lg:px-8"><div className="border-l-4 border-secondary bg-card p-6" data-edition-state={electionStatus.edition_state}>
      <h2 className="rule-label text-secondary">Election Day results · November 3, 2026</h2>
      <p className="mt-2 text-lg"><strong>{lead}</strong></p>
      <p className="mt-2 text-muted-foreground">First closes: Indiana and Kentucky at 6 PM ET; the last verified close is midnight ET (Alaska and Hawaii). This site links each state’s official results page. <Link className="editorial-link font-bold" href="/results/">Results status and poll-closing times →</Link></p>
      <p className="mt-3 font-mono text-xs text-muted-foreground">Status: {editionLabels[electionStatus.edition_state]} · updated {timestampLabel(electionStatus.updated_at)}</p>
    </div></div></section>
    <section id="midterm-coverage-counts" className="border-b bg-primary text-primary-foreground"><div className="mx-auto grid max-w-7xl grid-cols-2 px-5 md:grid-cols-4">{[['435', 'House districts'], ['35', 'Senate contests'], ['36', 'Governor races'], ['51', 'State/DC voting guides']].map(([number, label]) => <div className="border-l border-primary-foreground/20 px-4 py-6" key={label}><strong className="font-serif text-4xl text-highlight">{number}</strong><span className="mt-2 block text-sm">{label}</span></div>)}</div></section>
    <section id="us-midterm-certification-and-120th-congress-timeline" className="mx-auto max-w-7xl border-b px-5 py-14 lg:px-8">
      <div className="rule-label">Statutory &amp; constitutional calendar</div>
      <h2 className="mt-3 font-serif text-4xl font-bold">2026 U.S. midterm certification and 120th Congress timeline</h2>
      <p className="mt-4 max-w-3xl text-muted-foreground">Federal statutes and state election codes govern every post-election milestone between the November 3, 2026 general election and the convening of the 120th U.S. Congress. State and county canvassing boards audit returns, administer statutory recounts and December runoffs, certify official abstracts, and transmit Certificates of Election to the Clerk of the House and the Secretary of the Senate ahead of noon EST on January 3, 2027.</p>
      <div className="refresh-content">
        <div className="table-wrap" role="region" tabIndex={0} aria-label="2026 U.S. midterm statutory and constitutional post-election milestones">
          <table>
            <caption>Statutory and constitutional milestones from Election Day (November 3, 2026) through the convening of the 120th U.S. Congress (January 3, 2027)</caption>
            <thead>
              <tr>
                <th scope="col">Milestone</th>
                <th scope="col">Statutory window</th>
                <th scope="col">Governing authority</th>
                <th scope="col">Official action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">General Election Day</th>
                <td>Tuesday, November 3, 2026</td>
                <td><a href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a> &amp; <a href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec1.htm">2 U.S.C. § 1</a></td>
                <td>All 50 states hold federal general elections for 435 House seats and 35 Senate seats on the Tuesday after the first Monday in November.</td>
              </tr>
              <tr>
                <th scope="row">State canvass &amp; certification</th>
                <td>November–December 2026 (by state statute)</td>
                <td>State Secretaries of State &amp; canvassing boards (<a href="https://www.usa.gov/state-election-office">USA.gov directory</a>)</td>
                <td>County and state boards canvass provisional and absentee ballots, complete post-election audits, and sign official certified abstracts.</td>
              </tr>
              <tr>
                <th scope="row">Statutory recounts &amp; runoffs</th>
                <td>November–December 2026 (GA &amp; MS Dec. 1; LA Dec. 12)</td>
                <td>State election codes &amp; parish/county boards</td>
                <td>Close contests undergo statutory machine or hand recounts; states with majority-vote thresholds conduct December runoff elections.</td>
              </tr>
              <tr>
                <th scope="row">Certificate of Election transmission</th>
                <td>Upon certification, prior to Jan. 3, 2027</td>
                <td><a href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec1a.htm">2 U.S.C. §§ 1a, 1b</a> &amp; <a href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap2-sec26.htm">2 U.S.C. § 26</a></td>
                <td>Governors and Secretaries of State transmit signed Certificates of Election to the <a href="https://clerk.house.gov/">House Clerk</a> and <a href="https://www.senate.gov/about/officers-staff/secretary-of-the-senate.htm">Secretary of the Senate</a>.</td>
              </tr>
              <tr>
                <th scope="row">120th U.S. Congress convenes</th>
                <td>Sunday, January 3, 2027, 12:00 PM EST</td>
                <td><a href="https://constitution.congress.gov/constitution/amendment-20/">U.S. Constitution, 20th Amendment, § 2</a></td>
                <td>Members-elect present official credentials, take the constitutional oath of office, and convene the 120th Congress unless Congress sets another day by law.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section id="dated-forecast-snapshots" className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><div className="rule-label">The national outlook</div><h2 className="mt-3 font-serif text-4xl font-bold">Dated forecast snapshots</h2><p className="mt-3 max-w-3xl text-muted-foreground">Midterm Watch archives pre-election national chamber models from Princeton Election Consortium, Decision Desk HQ, and Poliwave with exact retrieval timestamps so readers can compare dated estimates separately from official post-election returns without mistaking historical projections for certified outcomes.</p><ForecastUpdate /><h3 className="mt-8 font-serif text-3xl font-bold">October 20: Democrats favored for the House; a close Senate.</h3><EditionNote /><RefreshContent html={refreshHtml('home.html')} /><p className="mt-7 flex flex-wrap gap-5 font-bold"><Link className="editorial-link" href="/forecast/">Compare national model snapshots</Link><Link className="editorial-link" href="/polls/">Inspect the Senate polls</Link></p></section>
    <DeadlineBoard initialDate={refresh.as_of_date} />
    <ElectionDayFaq />
    <section id="when-to-use-midterm-watch" className="mx-auto max-w-7xl border-t px-5 py-14 lg:px-8">
      <div className="rule-label">Scope &amp; official boundaries</div>
      <h2 className="mt-3 font-serif text-4xl font-bold">When to use Midterm Watch vs. your state election office</h2>
      <p className="mt-3 max-w-3xl text-muted-foreground">Midterm Watch operates as a non-partisan, source-linked research directory published by Oak and Main Developers LLC with no sponsorships and no political PAC funding. It never asks for personal or voter information; the <Link className="editorial-link" href="/privacy/">privacy policy</Link> explains how page visits are counted. Official state and county election authorities remain the sole binding source for personal voter records, live vote counts, and certified election certificates.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="border bg-card p-6">
          <h3 className="font-serif text-2xl font-bold">Use MidtermWatch.com if...</h3>
          <p className="mt-3 text-muted-foreground">You want a neutral, source-linked national index of all 435 U.S. House districts, 35 Senate contests, 36 governor races, 51 state and DC voting guides, dated pre-election forecast snapshots, and direct links to each state’s official election-authority results page.</p>
        </div>
        <div className="border bg-card p-6">
          <h3 className="font-serif text-2xl font-bold">Verify directly with your state or county election office if...</h3>
          <p className="mt-3 text-muted-foreground">Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need real-time unofficial vote counts, personal voter registration verification, recount petitions, or official certified abstracts (find your local authority via <Link className="editorial-link" href="/results/">official results links</Link> or <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices</a>).</p>
        </div>
      </div>
    </section>
    <section id="down-ballot-state-desk" className="mx-auto max-w-7xl border-t px-5 py-14 lg:px-8"><div className="rule-label">The state desk</div><h2 className="mt-3 font-serif text-4xl font-bold">Power is also decided down the ballot.</h2><p className="mt-3 max-w-3xl text-muted-foreground">Midterm Watch tracks 60 statewide executive contests (including all 30 attorney general and 26 elected secretary of state races), 32 legislative chambers, 17 judicial selections, and 15 state ballot measures alongside congressional races, linking each watchlist table to primary state election filings and non-partisan reference documentation.</p><div className="mt-8 grid gap-5 md:grid-cols-2">{downBallotSections.map(item => <div key={item.slug} className="border-t-2 border-secondary py-6"><h3 className="font-serif text-2xl"><Link className="editorial-link" href={`/down-ballot/${item.slug}/`}>{item.title}</Link></h3><p className="mt-3 max-w-xl text-muted-foreground">{item.description}</p></div>)}</div><p className="mt-7 text-sm text-muted-foreground">This is a selected national watchlist. Candidate lists show featured identities; linked ballot resources contain the complete field. Forecasts never serve as election calls.</p></section>
  </article>;
}
