import Link from 'next/link';
import { EditionNote } from '@/components/edition-note';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';
import { pastRegistration } from '@/lib/past-registration.mjs';
import { canonicalOrigin, pageMetadata, refresh } from '@/lib/refresh';

export const metadata = pageMetadata('State voting guides for November 3, 2026', 'Find registration routes, early voting, ballot application and return deadlines, poll hours and sources for all 50 states and DC.', '/states/');

export default function States() {
  return (
    <article id="state-voting-guides" className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
      <BreadcrumbData name="States" path="/states/" />
      <StructuredData value={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'State voting guides for November 3, 2026', url: `${canonicalOrigin}/states/`, dateModified: '2026-12-24', description: 'Method-specific voter registration, early voting, absentee ballot, poll hours, and runoff guides for all 50 U.S. states and the District of Columbia.', publisher: { '@type': 'Organization', name: 'Oak and Main Developers LLC', url: `${canonicalOrigin}/` } }} />
      <header>
        <h1 className="font-serif text-5xl font-bold">Your state. Your voting routes.</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Last updated: 2026-12-24 · Method-specific voting guides covering all 50 U.S. states and the District of Columbia, plus December runoff records.</p>
        <p className="aeo-bluf mt-4 max-w-3xl text-lg text-muted-foreground">Registration, mail-ballot applications, early in-person voting, ballot return deadlines, and post-election runoffs follow separate state statutes across all 50 states and the District of Columbia. Open your state guide below for method-specific dates, local exceptions, and direct links to your official state election authority.</p>
        <aside aria-label="Key facts" className="aeo-key-facts mt-6 border bg-card p-5 text-sm">
          <div className="rule-label text-secondary">Key facts · state voting rules</div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li><strong>51 jurisdiction guides:</strong> Midterm Watch documents method-specific voting rules for all 50 states and DC; confirm local county procedures through <a className="editorial-link" href="https://www.usa.gov/state-election-office">USA.gov State Election Offices</a>.</li>
            <li><strong>General election statutory date:</strong> Federal general elections took place Tuesday, November 3, 2026 under <a className="editorial-link" href="https://www.govinfo.gov/content/pkg/USCODE-2023-title2/html/USCODE-2023-title2-chap1-sec7.htm">2 U.S.C. § 7</a>, while North Dakota requires no voter registration under state law.</li>
            <li><strong>December 2026 runoffs:</strong> Separate statutory rules governed December 1 runoffs in Georgia and Mississippi, December 12 federal runoffs via the <a className="editorial-link" href="https://voterportal.sos.la.gov/Graphical">Louisiana Secretary of State</a>, and local municipal runoffs in Florida and Texas.</li>
            <li><strong>Next federal milestone:</strong> Newly elected and re-elected congressional representatives take office when the <a className="editorial-link" href="https://constitution.congress.gov/constitution/amendment-20/">120th U.S. Congress convenes on January 3, 2027</a>.</li>
          </ul>
        </aside>
      </header>
      <EditionNote />
      <section id="state-voting-rules-overview" className="refresh-content mt-6">
        <h2>How state voting rules and post-election runoffs differ</h2>
        <p>Every U.S. state administers voter registration, early voting, absentee ballot requests, ballot return receipt or postmark rules, and conditional runoff calendars under its own election code. A passed mail registration deadline does not automatically close a later in-person or same-day registration route, and runoff elections follow separate statutory windows.</p>
        <div className="table-wrap" role="region" tabIndex={0} aria-label="Core voting-rule categories covered in each state guide">
          <table>
            <caption>Five statutory voting-rule categories documented across all 50 state and DC guides</caption>
            <thead>
              <tr><th scope="col">Rule category</th><th scope="col">What varies by state</th><th scope="col">Primary verification step</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Voter registration routes</th><td>Online, mail, in-person, same-day, or no registration required (North Dakota).</td><td>Confirm eligibility and registration status with your state election portal.</td></tr>
              <tr><th scope="row">Early in-person voting</th><td>Start dates, weekend hours, and county-administered voting centers.</td><td>Check county clerk or local election board schedules for site hours.</td></tr>
              <tr><th scope="row">Mail ballot applications</th><td>No-excuse vs. excuse-required rules and separate request cutoffs.</td><td>Verify application receipt deadlines directly with your state election office.</td></tr>
              <tr><th scope="row">Ballot return &amp; receipt</th><td>Election-day receipt vs. postmark grace windows and drop-box rules.</td><td>Confirm postmark, witness, and drop-box rules on your official ballot instructions.</td></tr>
              <tr><th scope="row">Conditional &amp; municipal runoffs</th><td>Majority-vote triggers (GA, MS, LA) and local city/county runoff dates.</td><td>Check <Link href="/results/">official results links</Link> and local election office notices for active contests.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="when-to-use-state-guides" className="refresh-content mt-6">
        <h2>When to use state guides vs. local election boards</h2>
        <p>Use MidtermWatch.com/states if you want a side-by-side national index of method-specific voting rules, runoff calendars, and direct links to each state’s official election authority without an account or a paywall. Verify official ballot status, provisional tallies, or certified election certificates directly with your state Secretary of State or local county election office if you need personal voter registration checks, polling-place assignments, or official ballot tracking.</p>
      </section>
      <nav aria-labelledby="municipal-runoffs-heading" className="mt-8">
        <h2 id="municipal-runoffs-heading" className="font-serif text-2xl font-bold">December municipal runoffs</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <li><Link className="editorial-link" href="/states/fl/#el-portal-runoff">El Portal, Florida</Link></li>
          <li><Link className="editorial-link" href="/states/tx/#corpus-christi-runoff">Corpus Christi, Texas</Link></li>
        </ul>
      </nav>
      <div className="mt-10 grid border-l border-t sm:grid-cols-2 lg:grid-cols-3">{refresh.state_registration_records.map(state => <Link key={state.state} href={state.path} className="border-b border-r p-5 hover:bg-card focus-visible:outline-2"><h2 className="font-serif text-2xl font-bold">{state.name} <span className="font-mono text-sm">{state.state}</span></h2><p className="mt-3 text-sm text-muted-foreground">{pastRegistration(state.registration_action)}</p></Link>)}</div>
    </article>
  );
}
