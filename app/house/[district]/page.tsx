import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EditionNote } from '@/components/edition-note';
import { RefreshContent } from '@/components/refresh-content';
import { BreadcrumbData } from '@/components/structured-data';
import { houseDistricts, pageMetadata, refresh, refreshHtml } from '@/lib/refresh';
import { officialUpdates } from '@/lib/election-night-data';
import { officialUpdatesForPath } from '@/lib/election-night';
import { OfficialUpdateLinks } from '@/components/official-updates';
import { RaceResult } from '@/components/certified-results';
import { candidateLabel, voteLabel } from '@/lib/certified-results';
import { certifiedFor } from '@/lib/certified-results-data';
import { LA_DEC12_RESULTS } from '@/lib/la-dec12-results';

const louisianaRunoff = (district: string) => district === 'la-5' ? LA_DEC12_RESULTS.races[0] : district === 'la-6' ? LA_DEC12_RESULTS.races[1] : null;

export const dynamicParams = false;
export function generateStaticParams() { return houseDistricts.map(district => ({ district })); }
export async function generateMetadata({ params }: { params: Promise<{ district: string }> }): Promise<Metadata> {
  const { district } = await params;
  const race = refresh.house_races.find(row => row.district.toLowerCase() === district);
  if (!race) return { title: 'Race not found' };
  const result = certifiedFor('house', race.district);
  const runoff = louisianaRunoff(district);
  const description = runoff
    ? `Officially proclaimed December 12 runoff results for ${race.district}, published December 28 by the Louisiana Secretary of State; separate certification not verified.`
    : result
    ? `${candidateLabel(result.winner)} won ${race.district} with ${voteLabel(result.winner.votes)} votes in the state’s certified record. See the totals, the state document and the archived ratings.`
    : `Candidates, dated DDHQ and Cook ratings, the editorial outlook and voting guide for ${race.district}.`;
  return pageMetadata(`${race.district} House election 2026`, description, `/house/${district}/`);
}
export default async function HouseRace({ params }: { params: Promise<{ district: string }> }) {
  const { district } = await params;
  const race = refresh.house_races.find(row => row.district.toLowerCase() === district);
  if (!race) notFound();
  const runoff = louisianaRunoff(district);
  return <article className="mx-auto max-w-6xl px-5 py-14 lg:px-8"><BreadcrumbData name={race.district} path={`/house/${district}/`} parent={{ name: 'House races', path: '/house/' }} />
    <nav aria-label="Breadcrumb" className="rule-label"><Link href="/house/">House races</Link> / {race.district}</nav>
    <h1 className="mt-5 font-serif text-5xl font-bold">{race.district} · 2026 House election</h1>
    {runoff ? <section id="result" data-result="official-proclamation" className="refresh-content mt-7 border-l-4 border-secondary bg-card p-6" aria-labelledby="runoff-result-heading">
      <p className="rule-label text-secondary">December 12, 2026 runoff</p>
      <h2 id="runoff-result-heading">Official proclaimed runoff results</h2>
      <p>The Louisiana Secretary of State officially announced the runoff results on December 28. Separate certificates of election have not been verified.</p>
      <table className="max-w-xl"><caption>{runoff.contest}</caption><thead><tr><th scope="col">Candidate</th><th scope="col">Votes</th></tr></thead><tbody>{runoff.choices.map(choice => <tr key={choice.name}><td>{choice.name}</td><td className="tabular-nums">{voteLabel(choice.votes)}</td></tr>)}</tbody></table>
      <p><a href={LA_DEC12_RESULTS.source_url}>Secretary of State election proclamation</a> · <Link href="/results/la/#update-la-2026-12-28-house-runoffs-proclamation">Full official update and previous counts</Link></p>
    </section> : <RaceResult office="house" raceKey={race.district} state={race.state} />}
    <h2 className="mt-12 font-serif text-3xl font-bold">Before the election: archived ratings</h2>
    <p className="mt-3 max-w-3xl text-muted-foreground">These ratings were published before anyone voted. They are kept as a dated record and say nothing about who won.</p>
    <EditionNote />
    <RefreshContent html={refreshHtml(`races/house/${district}.html`)} />
    {/* Official post-election documents touching this contest; the ratings above remain the dated pre-election record. */}
    <OfficialUpdateLinks events={officialUpdatesForPath(officialUpdates, `/house/${district}/`)} heading="Official updates after the election" path={`/house/${district}/`} />
    <p className="mt-8"><Link className="editorial-link" href={`/states/${race.state.toLowerCase()}/`}>Open the {race.state} voting guide</Link> · <Link className="editorial-link" href="/results/">Election result status</Link></p>
  </article>;
}
