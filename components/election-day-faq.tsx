import { december15Special } from '@/lib/dec15-specials';
import Link from 'next/link';
import { officialResults, pollClose } from '@/lib/election-night-data';

// Visible FAQ text for the Election Day answer-led wave (no FAQPage schema yet —
// text first; schema polish is a deliberate cut if the deadline tightens).
// Facts come from content/election-night/poll-close-2026.json and
// official-results.json; race pages name a winner only from a state
// certification on file, and the site never calls a race itself. State guides link to dated unofficial counts where available.

const closeRowFor = (code: string) => pollClose.rows.find(row => row.state === code.toUpperCase());
const resultsRowFor = (code: string) => officialResults.rows.find(row => row.state === code.toUpperCase());

const closeAnswer = (code: string): string => {
  const row = closeRowFor(code);
  if (!row) return 'Closing times vary by state and sometimes by county.';
  if (row.tag === 'UNVERIFIED' || row.closes.length === 0) return `${row.name} closing times vary by locality; check the ${row.name} election office.`;
  return row.closes.length === 1
    ? `${row.name} polls close ${row.closes[0].et}.`
    : `${row.name} polls close ${row.closes.map(close => `${close.et} (${close.area.toLowerCase()})`).join('; ')}.`;
};

export const homeFaqSchemaItems = [
  {
    q: 'When was Election Day 2026?',
    a: 'Election Day was Tuesday, November 3, 2026. Every state held its general election that day.',
  },
  {
    q: 'What time do polls close?',
    a: 'Polls close in waves from 6 PM ET (Indiana and Kentucky) to midnight ET (Alaska and Hawaii), with county-level variation inside several states.',
  },
  {
    q: 'Where are 2026 results?',
    a: 'Each state’s election authority posts official results. House, Senate and governor pages here name the winner where certified state totals are on file. Midterm Watch makes no calls of its own.',
  },
] as const;

export function ElectionDayFaq({ state }: { state?: string }) {
  const code = state?.toUpperCase();
  const special = code && december15Special(code);
  const row = code ? closeRowFor(code) : undefined;
  const results = code ? resultsRowFor(code) : undefined;
  const name = row?.name ?? results?.name ?? '';
  const authorityShort = results ? results.authority.split('(')[0].trim() : 'state election authority';
  const items = code
    ? [
      { q: 'When was Election Day 2026?', a: <>Election Day was <strong>Tuesday, November 3, 2026</strong> — the general election in {name} was held that day.</> },
      { q: `What time do polls close in ${name}?`, a: <>{closeAnswer(code)}</> },
      { q: `Where are ${name} 2026 results?`, a: <>The {authorityShort} publishes official results. <Link className="editorial-link font-bold" href={`/results/${code.toLowerCase()}/`}>{name} poll-closing times and the official results page →</Link> {code === 'LA'
        ? <>This guide shows only <a className="editorial-link font-bold" href="#louisiana-december-results">the December 12 U.S. House runoff counts</a>, officially proclaimed by the Louisiana Secretary of State on December 28. Separate certificates of election have not been verified. It makes no independent race calls.</>
        : special
          ? <>See <a className="editorial-link font-bold" href={'#' + special.anchor}>unofficial December 15 results for {special.label}</a>. Midterm Watch calls no races.</>
          : <>This guide does not publish vote counts or call races.</>}</> },
    ]
    : [
      { q: 'When was Election Day 2026?', a: <>Election Day was <strong>Tuesday, November 3, 2026</strong>. Every state held its general election that day.</> },
      { q: 'What time do polls close?', a: <>Polls close in waves from <strong>6 PM ET</strong> (Indiana and Kentucky) to midnight ET (Alaska and Hawaii), with county-level variation inside several states. The full <Link className="editorial-link font-bold" href="/results/">poll-closing schedule →</Link></> },
      { q: 'Where are 2026 results?', a: <>Each state’s election authority posts official results. House, Senate and governor pages here name the winner where certified state totals are on file. Midterm Watch makes no calls of its own. <Link className="editorial-link font-bold" href="/results/">Results status for all 50 states and DC →</Link></> },
    ];
  return <section id="election-day-faq" className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><div className="rule-label">Election Day questions</div><h2 className="mt-3 font-serif text-4xl font-bold">Common questions, answered first</h2><p className="mt-3 max-w-3xl text-muted-foreground">{code ? `Midterm Watch summarizes the statutory November 3, 2026 general election date, verified poll-closing schedule, and official ${authorityShort} results link for ${name} so voters and researchers can verify certified election records directly without relying on projections or live vote-count feeds.` : 'Midterm Watch summarizes the statutory November 3, 2026 general election date, verified nationwide poll-closing waves from 6 PM ET to midnight ET, and official state election-authority results portals across all 50 states and DC without publishing live vote counts or race calls.'}</p><div className="mt-8 grid gap-5 md:grid-cols-3">{items.map(item => <div key={item.q} className="border bg-card p-6"><h3 className="font-serif text-2xl">{item.q}</h3><p className="mt-3 text-muted-foreground">{item.a}</p></div>)}</div></section>;
}
