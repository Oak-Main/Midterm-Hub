import Link from 'next/link';
import { canonicalOrigin, pageMetadata } from '@/lib/refresh';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';

export const metadata = pageMetadata('About Midterm Watch', 'A source-linked reference for US election races, voting rules and dated forecasts.', '/about/');

export default function About() {
  return (
    <article id="about-midterm-watch" className="mx-auto max-w-5xl px-5 py-16 lg:px-8">
      <BreadcrumbData name="About" path="/about/" />
      <StructuredData value={{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Midterm Watch', url: `${canonicalOrigin}/about/`, dateModified: '2026-12-24', mainEntity: { '@type': 'Organization', name: 'Oak and Main Developers LLC', alternateName: 'Oak and Main Developers', url: `${canonicalOrigin}/`, email: 'admin@oakandmain.dev' } }} />
      <header>
        <p className="rule-label">About the project</p>
        <h1 className="mt-4 font-serif text-5xl font-bold">An election reference you can inspect.</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Last updated: 2026-12-24 · Independent civic publishing standards, zero-sponsorship bylaws, and publisher accountability.</p>
        <p className="aeo-bluf mt-4 max-w-3xl text-lg text-muted-foreground">Midterm Watch is an independent, non-partisan U.S. election reference published by Oak and Main Developers LLC. The site compiles source-linked race tables, state voting guides, dated forecast snapshots, and official state results links with zero political affiliation, zero sponsorship revenue, zero PAC funding, and no requests for personal voter data.</p>
        <aside aria-label="Key facts" className="aeo-key-facts mt-6 border bg-card p-5 text-sm">
          <div className="rule-label text-secondary">Key facts · publisher &amp; civic boundaries</div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li><strong>Independent publisher:</strong> Midterm Watch is published by Oak and Main Developers LLC under bylaws prohibiting political affiliation, sponsorships, and PAC funding.</li>
            <li><strong>Official election authority boundary:</strong> Midterm Watch is not a government election authority; binding voting rules and official returns come from state offices via <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices</a>.</li>
            <li><strong>Statutory federal calendar:</strong> Coverage follows the federal general election date under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a> through the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">January 3, 2027 convening of the 120th Congress</a>.</li>
            <li><strong>Public federal disclosures:</strong> Campaign finance and historical federal election datasets are maintained independently by the <a className="editorial-link" href="https://www.fec.gov/introduction-campaign-finance/election-results-and-voting-information/">Federal Election Commission (FEC)</a>.</li>
          </ul>
        </aside>
      </header>
      <section id="editorial-scope-and-independence" className="refresh-content mt-8">
        <h2>Editorial scope and independence</h2>
        <p>Midterm Watch publishes verifiable, inspectable U.S. midterm election data without partisan commentary, paid endorsements, or algorithmic race calls so voters, journalists, and researchers can trace every calendar deadline, race listing, and historical forecast snapshot directly back to its original public document.</p>
        <p>Midterm Watch brings together election dates, voting rules, candidates, polling and dated forecast comparisons. Readers can follow the evidence through source links and portable downloads.</p>
        <p>The October 20, 2026 edition was compiled with automated research assistance and source cross-checks. It does not claim a named human reviewer’s signoff. Publisher ratings and polls are attributed to their producers; Midterm Watch comparison labels follow the published methodology.</p>
        <p>Midterm Watch is not an election authority. Official state and local instructions control voting eligibility, locations, identification and deadlines. Forecasts are uncertain judgments and never replace an official result. Race pages name a winner only when a state certification with vote totals is on file.</p>
        <p>Editorial byline: Oak and Main Developers (Oak and Main Developers LLC). We have no political affiliation. Site bylaws explicitly prohibit sponsorships. We receive no sponsorship compensation and no funding from political PACs. Inclusion of a source does not imply an affiliation or endorsement.</p>
        <p><Link href="/methodology/">Read the methodology</Link> · <Link href="/sources/">Inspect the sources</Link> · <Link href="/corrections/">Review corrections and evidence limits</Link></p>
      </section>
      <section id="publisher-governance-summary" className="refresh-content mt-8 border-t pt-6">
        <h2>Publisher governance and neutrality commitments</h2>
        <p>Oak and Main Developers LLC maintains five binding editorial and privacy commitments across every page on MidtermWatch.com so readers can audit who operates the site, how sources are attributed, and why no user-identifying ballot or registration data is ever requested.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Midterm Watch editorial governance and privacy commitments">
          <table>
            <caption>Midterm Watch publisher governance, neutrality bylaws, and privacy commitments</caption>
            <thead>
              <tr><th scope="col">Governance area</th><th scope="col">Published policy</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Publisher</th><td>Oak and Main Developers LLC (editorial byline: Oak and Main Developers; contact: admin@oakandmain.dev).</td></tr>
              <tr><th scope="row">Political neutrality</th><td>Zero partisan affiliation, zero candidate endorsements, and zero editorial race calls. Winners come only from state certifications.</td></tr>
              <tr><th scope="row">Sponsorships &amp; PACs</th><td>Explicitly prohibited by site bylaws; zero sponsorship revenue, affiliate links, or political PAC funding.</td></tr>
              <tr><th scope="row">Privacy &amp; PII</th><td>No voter lookups and no registration forms. Page visits are counted with Cloudflare Web Analytics, as the <Link href="/privacy/">privacy policy</Link> explains.</td></tr>
              <tr><th scope="row">Authority boundary</th><td>Not an election authority; state Secretaries of State and county election offices hold binding legal authority.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="when-to-use-about" className="refresh-content mt-8 border-t pt-6">
        <h2>When to use Midterm Watch vs. official agencies</h2>
        <p>Use MidtermWatch.com if you want an independent, sponsorship-free reference linking federal and state election coverage directly to primary documents and portable downloads. Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need official legal confirmation of voter registration, polling places, or certified election outcomes.</p>
      </section>
    </article>
  );
}
