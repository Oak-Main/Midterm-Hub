import { december15Special } from '@/lib/dec15-specials';
import type { Metadata } from 'next';
import { LA_DEC12_RESULTS } from '@/lib/la-dec12-results';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ElectionCard } from '@/components/election-card';
import { RunoffRegistration } from '@/components/runoff-registration';
import { EditionNote } from '@/components/edition-note';
import { RefreshContent } from '@/components/refresh-content';
import { LocalNotice } from '@/components/local-notice';
import { noticesFor } from '@/lib/local-notices';
import { BreadcrumbData } from '@/components/structured-data';
import { forState, states } from '@/lib/data';
import { guideFor, pageMetadata, refreshHtml, stateGuideHtml } from '@/lib/refresh';
import { ElectionDayFaq } from '@/components/election-day-faq';
// Eastern date of the build. It can only end a notice, never extend one.
const builtOn = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
export const dynamicParams = false;
export function generateStaticParams() { return states.map(([state]) => ({ state: state.toLowerCase() })); }
export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> { const { state } = await params; const guide = guideFor(state); if (!guide) return { title: 'State not found' }; const general = forState(guide.state).some(row => row.election_type === 'general' && row.election_date === '2026-11-03'); const description = december15Special(guide.state)?.description ?? (guide.state === 'LA' ? 'Louisiana’s December 12, 2026 election: absentee ballot receipt deadline, parish and sample-ballot lookup, poll hours and November 3 archive.' : general ? `${guide.name}'s 2026 general election was Tuesday, November 3, 2026. Archived registration, mail-ballot and early-voting deadlines, poll hours and the official results page.` : `${guide.name}'s November 3 election: registration by method, ballot applications and returns, early voting and poll hours.`); return { twitter: { card: 'summary_large_image' as const }, ...pageMetadata(`${guide.name} 2026 Election Results, Dates & Poll Hours`, description, `/states/${state.toLowerCase()}/`) }; }
export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params; const guide = guideFor(state); if (!guide) notFound();
  const special = december15Special(guide.state);
  const archive = forState(guide.state).filter(row => row.election_date < '2026-11-03');
  return <article className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><BreadcrumbData name={guide.name} path={`/states/${state}/`} parent={{ name: 'States', path: '/states/' }} /><nav className="rule-label" aria-label="Breadcrumb"><Link href="/states/">States</Link> / {guide.state}</nav><h1 className="mt-5 font-serif text-5xl font-bold">{guide.name} voting guide</h1>
    {guide.state === 'AR' && <RefreshContent html={refreshHtml('local/arkansas-senate-district-18.html')} />}
    {guide.state === 'IA' && <RefreshContent html={refreshHtml('local/iowa-senate-district-11.html')} />}
    {noticesFor(guide.state).map(notice => <LocalNotice key={notice.file} notice={notice} html={refreshHtml(notice.file)} builtOn={builtOn} />)}
    {guide.state === 'MS' && <RefreshContent html={refreshHtml('local/mississippi-senate-district-34.html')} />}
    {guide.state === 'LA' ? (
      <section className="mt-5 max-w-3xl" aria-labelledby="louisiana-december-heading">
        <h2 id="louisiana-december-heading" className="font-serif text-3xl font-bold">Saturday, December 12, 2026 election</h2>
        <div className="mt-5 border-l-4 border-secondary bg-card p-5" id="louisiana-december-results">
          <h3 className="font-serif text-2xl font-bold">U.S. House runoffs: official proclaimed results</h3>
          <p className="mt-2 text-sm text-muted-foreground">The <a className="editorial-link" href={LA_DEC12_RESULTS.source_url}>Louisiana Secretary of State’s election proclamation</a> dated and posted <time dateTime={LA_DEC12_RESULTS.published_at}>{LA_DEC12_RESULTS.published_label}</time> officially announces these runoff totals and replaces the December 13 unofficial snapshot. Separate certificates of election have not been verified. See the <Link className="editorial-link" href="/results/la/#update-la-2026-12-28-house-runoffs-proclamation">documented changes</Link>. This site makes no independent race calls.</p>
          {LA_DEC12_RESULTS.races.map(race => <table key={race.contest} className="mt-4 w-full max-w-xl text-left text-sm">
            <caption className="text-left font-bold">{race.contest}</caption>
            <thead><tr><th scope="col">Candidate</th><th scope="col" className="text-right">Votes</th><th scope="col" className="text-right">Share</th></tr></thead>
            <tbody>{race.choices.map(choice => <tr key={choice.name}><td>{choice.name}</td><td className="text-right tabular-nums">{choice.votes.toLocaleString('en-US')}</td><td className="text-right tabular-nums">{Math.round(choice.votes / race.choices.reduce((sum, item) => sum + item.votes, 0) * 100)}%</td></tr>)}</tbody>
          </table>)}
        </div>
        <p className="mt-4 text-lg"><strong>The absentee ballot receipt deadline was Friday, December 11 at <time dateTime="2026-12-11T16:30:00-06:00">4:30 p.m. CT / 2:30 p.m. PT</time>.</strong> For most absentee voters, the parish registrar had to receive the completed ballot by that time. Military, overseas and hospitalized voters had separate receipt deadlines.</p>
        <p className="mt-4">Voting has ended. It was limited to precincts with a contest, where polls were open from 7 a.m. to 8 p.m. CT.</p>
        <p className="mt-4">The Secretary of State&rsquo;s <a className="editorial-link" href="https://voterportal.sos.la.gov/candidateinquiry">candidate inquiry</a> listed these contests: U.S. Representative runoffs in the 5th and 6th Congressional Districts; a special primary for State Senator, 14th Senatorial District (East Baton Rouge); district judge races in the 12th, 18th, 22nd, 27th and 30th Judicial District Courts; district attorney races in the 2nd and 31st Judicial District Courts; and City of Shreveport contests for mayor, City Court judge and District F council.</p>
        <ul className="my-5 flex flex-wrap gap-x-5 gap-y-2">
          <li><a className="editorial-link" href="https://voterportal.sos.la.gov/Home/ParishLogin">Parish lookup</a></li>
          <li><a className="editorial-link" href="https://voterportal.sos.la.gov/sampleballot">Sample ballot lookup</a></li>
          <li><a className="editorial-link" href="https://www.sos.la.gov/media/x2jfrc1e/louisiana-election-quick-facts.pdf">Official parish list and deadline exceptions</a></li>
          <li><a className="editorial-link" href="https://www.sos.la.gov/elections-voting/election-dates">Official election dates and instructions</a></li>
          <li><a className="editorial-link" href="https://voterportal.sos.la.gov/Graphical">Official December 12 results</a></li>
        </ul>
        <p className="mb-5 text-sm text-muted-foreground">December election information checked December 12, 2026.</p>
        <RefreshContent html={refreshHtml('runoffs/la.html')} />
        <RunoffRegistration state={guide.state} />
      </section>
    ) : special ? null : <>
      <p className="mt-5 max-w-2xl text-lg"><strong>{guide.name}’s 2026 general election was Tuesday, November 3, 2026.</strong> Official results post on the election authority’s page — linked below and from the results page.</p><EditionNote /><p className="my-5"><a className="editorial-link" href={guide.official_url} target="_blank" rel="noopener noreferrer">Open the election authority’s current instructions</a></p><p className="-mt-2 mb-5"><Link className="editorial-link" href={`/results/${state}/`}>{`2026 ${guide.name} results: poll closing times and the official results page →`}</Link></p>
    </>}
    {guide.state === 'FL' && <RefreshContent html={refreshHtml('local/miami-dade-municipal-runoffs.html')} />}
    {guide.state === 'NJ' && <RefreshContent html={refreshHtml('local/stillwater-school-election.html')} />}
    {guide.state === 'TX' && <RefreshContent html={refreshHtml('local/texas-december-elections.html')} />}
    {guide.state === 'LA' || special ? (
      <details className="mt-10 border-t pt-6">
        <summary className="cursor-pointer font-bold">November 3, 2026 election archive</summary>
        <EditionNote />
        <p className="my-5"><a className="editorial-link" href={guide.official_url} target="_blank" rel="noopener noreferrer">{special ? 'Election authority website' : 'Official 2026 election calendar (PDF)'}</a></p>
        <p className="my-5"><Link className="editorial-link" href={`/results/${state}/`}>November 3 results and poll-closing record →</Link></p>
        <RefreshContent html={stateGuideHtml(state)} />
        <ElectionDayFaq state={state} />
      </details>
    ) : <>
      <RefreshContent html={stateGuideHtml(state)} />{['GA', 'MS'].includes(guide.state) && <section className="mt-10"><h2 className="font-serif text-3xl font-bold">Conditional runoff</h2><RunoffRegistration state={guide.state} /><RefreshContent html={refreshHtml(`runoffs/${state}.html`)} /></section>}<ElectionDayFaq state={state} />
    </>}{archive.length > 0 && <details className="mt-12 border-t pt-6"><summary className="cursor-pointer font-bold">Historical calendar records · original source-check dates retained</summary><p className="my-5 text-sm text-muted-foreground">These archived records concern earlier elections and are not current registration instructions.</p><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{archive.map(row => <ElectionCard key={row.id} election={row} />)}</div></details>}</article>;
}
