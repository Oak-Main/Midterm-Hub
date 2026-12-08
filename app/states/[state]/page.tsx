import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ElectionCard } from '@/components/election-card';
import { RunoffRegistration } from '@/components/runoff-registration';
import { EditionNote } from '@/components/edition-note';
import { RefreshContent } from '@/components/refresh-content';
import { BreadcrumbData } from '@/components/structured-data';
import { forState, states } from '@/lib/data';
import { guideFor, pageMetadata, refreshHtml } from '@/lib/refresh';
import { ElectionDayFaq } from '@/components/election-day-faq';
export const dynamicParams = false;
export function generateStaticParams() { return states.map(([state]) => ({ state: state.toLowerCase() })); }
export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> { const { state } = await params; const guide = guideFor(state); if (!guide) return { title: 'State not found' }; const general = forState(guide.state).some(row => row.election_type === 'general' && row.election_date === '2026-11-03'); const description = general ? `${guide.name}'s 2026 general election is Tuesday, November 3, 2026. Registration, mail-ballot and early-voting deadlines, poll hours and the official results page.` : `${guide.name}'s November 3 election: registration by method, ballot applications and returns, early voting and poll hours.`; return { twitter: { card: 'summary_large_image' as const }, ...pageMetadata(`${guide.name} 2026 Election Results, Dates & Poll Hours`, description, `/states/${state.toLowerCase()}/`) }; }
export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params; const guide = guideFor(state); if (!guide) notFound();
  const archive = forState(guide.state).filter(row => row.election_date < '2026-11-03');
  return <article className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><BreadcrumbData name={guide.name} path={`/states/${state}/`} parent={{ name: 'States', path: '/states/' }} /><nav className="rule-label" aria-label="Breadcrumb"><Link href="/states/">States</Link> / {guide.state}</nav><h1 className="mt-5 font-serif text-5xl font-bold">{guide.name} voting guide</h1><p className="mt-5 max-w-2xl text-lg"><strong>{guide.name}’s 2026 general election is Tuesday, November 3, 2026.</strong> Polls close at the times listed below; results post on the election authority’s official page — linked below and from the results page.</p><EditionNote /><p className="my-5"><a className="editorial-link" href={guide.official_url} target="_blank" rel="noopener noreferrer">Open the election authority’s current instructions</a></p>{/* KEVYN-WRITE: per-state results link — poll closing times and the official results page for this state | facts: /results/[state]/ route; content/election-night/poll-close-2026.json and official-results.json rows for this state */}<p className="-mt-2 mb-5"><Link className="editorial-link" href={`/results/${state}/`}>{`2026 ${guide.name} results: poll closing times and the official results page →`}</Link></p>
    {guide.state === 'FL' && <RefreshContent html={refreshHtml('local/miami-dade-municipal-runoffs.html')} />}
    {guide.state === 'NJ' && <RefreshContent html={refreshHtml('local/stillwater-school-election.html')} />}
    {guide.state === 'TX' && <RefreshContent html={refreshHtml('local/texas-december-elections.html')} />}
    <RefreshContent html={refreshHtml(`states/${state}.html`)} />{['GA', 'MS', 'LA'].includes(guide.state) && <section className="mt-10"><h2 className="font-serif text-3xl font-bold">Conditional runoff</h2><RunoffRegistration state={guide.state} /><RefreshContent html={refreshHtml(`runoffs/${state}.html`)} /></section>}<ElectionDayFaq state={state} />{archive.length > 0 && <details className="mt-12 border-t pt-6"><summary className="cursor-pointer font-bold">Historical calendar records · original source-check dates retained</summary><p className="my-5 text-sm text-muted-foreground">These archived records concern earlier elections and are not current registration instructions.</p><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{archive.map(row => <ElectionCard key={row.id} election={row} />)}</div></details>}</article>;
}
