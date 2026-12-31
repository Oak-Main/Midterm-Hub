import Link from 'next/link';
import { EditionNote } from '@/components/edition-note';
import { RefreshContent } from '@/components/refresh-content';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';
import { canonicalOrigin, pageMetadata, refreshHtml } from '@/lib/refresh';

export const metadata = pageMetadata('Election research and forecast methodology', 'How Midterm Watch separates voting facts, polling, attributed forecasts, editorial comparisons and election results.', '/methodology/');

const methodologyFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does Midterm Watch separate election facts from forecasts and official results?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Midterm Watch treats voting statutes, polling surveys, attributed pre-election forecasts, editorial comparison labels, and official post-election returns as separate content types. A pre-election forecast never automatically becomes an election result or race call.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does rebuilding Midterm Watch renew old source verification dates?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Source publication, poll fieldwork, actual research check, dataset revision, and browser render time remain distinct. A rebuild does not renew an old source check, and historical election records retain their original retrieval dates.',
      },
    },
  ],
};

export default function Methodology() {
  return (
    <article id="election-research-methodology" className="mx-auto max-w-5xl px-5 py-14 lg:px-8">
      <BreadcrumbData name="Methodology" path="/methodology/" />
      <StructuredData value={{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Election research and forecast methodology', url: `${canonicalOrigin}/methodology/`, dateModified: '2027-01-03', publisher: { '@type': 'Organization', name: 'Oak and Main Developers LLC', url: `${canonicalOrigin}/` } }} />
      <StructuredData value={methodologyFaqJsonLd} />
      <header>
        <p className="rule-label">Standards desk</p>
        <h1 className="mt-3 font-serif text-5xl font-bold">Evidence before certainty.</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Last updated: 2027-01-03 · Evidence rules, forecast attribution, and certification hierarchy for the 2026 U.S. midterms.</p>
        <p className="aeo-bluf mt-4 max-w-3xl text-lg text-muted-foreground">Midterm Watch separates official voting statutes, original polling surveys, attributed pre-election forecasts, editorial comparison labels, and certified state election returns into distinct provenance layers. Every claim retains its actual retrieval date and primary source link so dated forecasts are never confused with official post-election results or congressional certification.</p>
        <aside aria-label="Key facts" className="aeo-key-facts mt-6 border bg-card p-5 text-sm">
          <div className="rule-label text-secondary">Key facts · verification rules</div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li><strong>Two-source rule for calendar &amp; candidate records:</strong> General election dates under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a> and candidate identities require at least two documented source records in scope.</li>
            <li><strong>Official election instructions control:</strong> Binding voter eligibility, ballot return deadlines, and recount outcomes come from state and county authorities listed via <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices</a>.</li>
            <li><strong>Certification hierarchy:</strong> Only state-issued Certificates of Election under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec1a.htm">2 U.S.C. § 1a</a> and <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap2-sec26.htm">2 U.S.C. § 26</a> establish official credentials for the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">120th U.S. Congress</a>.</li>
            <li><strong>FEC scope boundary:</strong> The <a className="editorial-link" href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">Federal Election Commission</a> oversees campaign finance disclosure and historical federal statistics rather than live ballot counting.</li>
          </ul>
        </aside>
      </header>
      <EditionNote />
      <section id="evidence-and-attribution-standards" className="mt-6">
        <h2 className="font-serif text-3xl font-bold">Evidence and attribution standards</h2>
        <RefreshContent html={refreshHtml('methodology.html')} />
      </section>
      <section id="dates-and-verification-boundaries" className="mt-10 border-t pt-6">
        <h2 className="font-serif text-3xl font-bold">Dates describe different things</h2>
        <p className="mt-4">Midterm Watch enforces strict separation between source publication dates, polling fieldwork windows, editorial source-check dates, static build timestamps, and official state certification acts so site rebuilds never disguise older research editions as newly verified authority determinations.</p>
        <p className="mt-4">Source publication, poll fieldwork, actual research check, dataset revision and browser render time remain distinct. A rebuild does not renew an old source check. Historical election records retain their original retrieval dates.</p>
        <h3 className="mt-8 font-serif text-2xl font-bold">Confidence and review</h3>
        <p className="mt-4">Current guides use source cross-checks and explicit method rules. Original calendar records marked “Confirmed official” describe their source classification. This refresh does not invent a human approval or extend historical verification to newly added claims.</p>
      </section>
      <section id="certification-evidence-hierarchy" className="refresh-content mt-10 border-t pt-6">
        <h2>Post-election evidence and certification hierarchy</h2>
        <p>Midterm Watch distinguishes five evidentiary stages between pre-election modeling and the seating of the 120th Congress on January 3, 2027, requiring an explicit primary government document before any contest record advances from an unofficial tally or recount to a certified outcome.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Post-election evidence and certification hierarchy">
          <table>
            <caption>Five-tier evidentiary hierarchy separating dated forecasts from certified congressional election credentials</caption>
            <thead>
              <tr><th scope="col">Evidence tier</th><th scope="col">Primary source</th><th scope="col">Legal or editorial effect</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Pre-election forecast</th><td>Named forecast publisher with retrieval date</td><td>Historical probabilistic estimate only; never an election result or race call.</td></tr>
              <tr><th scope="row">Election-night unofficial tally</th><td>State or county election results portal</td><td>Preliminary reported returns subject to provisional, absentee, and canvass updates.</td></tr>
              <tr><th scope="row">Amended return or recount</th><td>County clerk, canvassing board, or Secretary of State report</td><td>Documents local reporting-unit corrections or recount adjustments; not statewide certification.</td></tr>
              <tr><th scope="row">Certified state abstract</th><td>State Canvassing Board or Secretary of State certification</td><td>Establishes official state-level results on the state’s statutory canvass schedule. The only evidence from which a race page here names a winner.</td></tr>
              <tr><th scope="row">Congressional credentials</th><td>Signed Certificate of Election (<a href="https://clerk.house.gov/">House Clerk</a> / <a href="https://www.senate.gov/about/officers-staff/secretary-of-the-senate.htm">Senate Secretary</a>)</td><td>Was required for seating and the oath of office when the 120th Congress convened Jan. 3, 2027.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="when-to-use-midterm-watch-methodology" className="refresh-content mt-10 border-t pt-6">
        <h2>When to use this methodology vs. legal authority guidance</h2>
        <p>Use MidtermWatch.com if you want transparent provenance rules showing how race tables, dated forecast snapshots, and <Link href="/sources/">source register entries</Link> are cross-checked without hidden averaging. Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need binding statutory determinations or court-admissible certification records.</p>
      </section>
    </article>
  );
}
