import Link from 'next/link';
import { EditionNote } from '@/components/edition-note';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';
import { canonicalOrigin, pageMetadata, refreshSources } from '@/lib/refresh';

export const metadata = pageMetadata('Election source register', 'Source URLs, actual publication vintages, research check dates and limitations for the October 20 election edition.', '/sources/');

export default function Sources() {
  const officialGovCount = refreshSources.filter(source => {
    try {
      const host = new URL(source.url).hostname.toLowerCase();
      return host.endsWith('.gov') || host.endsWith('.us');
    } catch {
      return false;
    }
  }).length;
  const distinctPublishers = new Set(refreshSources.map(source => source.publisher)).size;

  return <>
    <article id="election-source-register" className="mx-auto max-w-7xl px-5 pt-14 lg:px-8">
      <BreadcrumbData name="Sources" path="/sources/" />
      <StructuredData value={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Election source register', url: `${canonicalOrigin}/sources/`, dateModified: '2026-12-14', description: `Source register documenting ${refreshSources.length} URLs across ${distinctPublishers} publishers with explicit publication vintages and retrieval dates.`, publisher: { '@type': 'Organization', name: 'Oak and Main Developers LLC', url: `${canonicalOrigin}/` } }} />
      <header>
        <h1 className="font-serif text-5xl font-bold">Follow every source.</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Last updated: 2026-12-14 · {refreshSources.length} documented source entries across {distinctPublishers} publishers with explicit publication vintages and check dates.</p>
        <p className="aeo-bluf mt-4 max-w-3xl text-lg text-muted-foreground">The Midterm Watch source register resolves every citation key in the 2026 midterm edition to its primary URL, publisher name, original publication vintage, exact retrieval date, and documented scope limits. Readers can audit {refreshSources.length} source records directly, including {officialGovCount} official government domain references.</p>
        <aside aria-label="Key facts" className="aeo-key-facts mt-6 border bg-card p-5 text-sm">
          <div className="rule-label text-secondary">Key facts · source register inventory</div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li><strong>Complete citation resolution:</strong> All {refreshSources.length} source keys across {distinctPublishers} publishers resolve to explicit HTTPS URLs in the register table below.</li>
            <li><strong>Primary government records:</strong> {officialGovCount} entries point directly to `.gov` or `.us` domains, complemented by the <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices directory</a>.</li>
            <li><strong>Statutory federal anchors:</strong> Federal timing and certification rules trace to <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a> and the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">20th Amendment, Section 2</a>.</li>
            <li><strong>Federal election archive:</strong> Official federal campaign finance records and post-certification statistics are published by the <a className="editorial-link" href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">Federal Election Commission (FEC)</a>.</li>
          </ul>
        </aside>
      </header>
      <EditionNote />
      <section id="source-register-overview" className="refresh-content mt-6">
        <h2>How source keys and retrieval dates work</h2>
        <p>The short source keys beside tables across Midterm Watch resolve directly to the verified publisher records below. Research check dates describe when Midterm Watch retrieved a source and never make older forecasts or surveys current, while publisher access restrictions and statutory update schedules are documented alongside each entry.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Summary of source categories in the Midterm Watch register">
          <table>
            <caption>Summary of primary and secondary source categories documented in the Midterm Watch source register</caption>
            <thead>
              <tr><th scope="col">Source category</th><th scope="col">Examples in register</th><th scope="col">How Midterm Watch uses it</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">State &amp; local election offices</th><td>State Secretaries of State, Boards of Elections, County Clerks</td><td>Binding authority for voting deadlines, runoff schedules, poll hours, and official results portals.</td></tr>
              <tr><th scope="row">Federal statutes &amp; Constitution</th><td><a href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a>, <a href="https://constitution.congress.gov/constitution/amendment-20/">20th Amendment</a>, <a href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">FEC</a></td><td>Governs federal Election Day timing, standard time rules, Certificates of Election, and congressional seating.</td></tr>
              <tr><th scope="row">Dated forecast producers</th><td>Decision Desk HQ, Cook Political Report, UVA Center for Politics, PEC, Poliwave</td><td>Attributed historical pre-election estimates archived with exact retrieval dates; never used as race calls.</td></tr>
              <tr><th scope="row">Non-partisan civic references</th><td>Ballotpedia, Vote.org, NPR, state legislative compilations</td><td>Secondary cross-check references paired with primary official sources under the two-source calendar rule.</td></tr>
              <tr><th scope="row">Post-election official documents</th><td>Canvassing board minutes, amended clerk returns, recount certificates</td><td>Tracked separately on <Link href="/results/">the results status hub</Link> with exact reporting-unit scope and caveats.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="when-to-use-source-register" className="refresh-content mt-6">
        <h2>When to inspect the register vs. primary agencies</h2>
        <p>Use MidtermWatch.com/sources if you want to verify the exact URL, publication vintage, and retrieval timestamp behind any table or claim on Midterm Watch or download the full JSON register from <Link href="/data/">open data</Link>. Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need updated post-retrieval agency filings.</p>
      </section>
    </article>

    <div className="mx-auto max-w-7xl px-5 pb-14 lg:px-8">
      <p className="mb-7 mt-8">The short source keys beside tables resolve here. Research dates describe actual source checks; they do not make older forecasts or surveys current. Publisher access restrictions may affect automated requests.</p>
      <div className="refresh-content"><div className="table-wrap" role="region" tabIndex={0} aria-label="Election source register"><table><caption>{refreshSources.length} source entries · some entries refer to different records from the same publisher.</caption><thead><tr>{['Key', 'Publisher and document', 'Source vintage', 'Checked', 'Limits'].map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead><tbody>{refreshSources.map(source => <tr id={`source-${source.id}`} key={source.id}><td>{source.id}</td><td><a href={source.url} target="_blank" rel="noopener noreferrer">{source.publisher}: {source.title}</a></td><td>{source.source_updated ?? 'Not separately stated'}</td><td>{source.retrieved_on}</td><td>{source.note ?? 'See the linked source and the relevant claim’s scope.'}</td></tr>)}</tbody></table></div></div>
    </div>
  </>;
}
