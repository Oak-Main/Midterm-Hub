import Link from 'next/link';
import { EditionNote } from '@/components/edition-note';
import { BreadcrumbData } from '@/components/structured-data';
import { pageMetadata, refresh } from '@/lib/refresh';
export const metadata = pageMetadata('State voting guides for November 3, 2026', 'Find registration routes, early voting, ballot application and return deadlines, poll hours and sources for all 50 states and DC.', '/states/');
export default function States() {
  return <article className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><BreadcrumbData name="States" path="/states/" /><h1 className="font-serif text-5xl font-bold">Your state. Your voting routes.</h1><EditionNote /><p className="max-w-3xl text-lg">Registration, ballot applications, early voting and ballot return have separate rules. Open your guide for the method-specific dates, local exceptions and official authority.</p>
    <nav aria-labelledby="municipal-runoffs-heading" className="mt-8">
      <h2 id="municipal-runoffs-heading" className="font-serif text-2xl font-bold">December municipal runoffs</h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <li><Link className="editorial-link" href="/states/fl/#el-portal-runoff">El Portal, Florida</Link></li>
        <li><Link className="editorial-link" href="/states/tx/#corpus-christi-runoff">Corpus Christi, Texas</Link></li>
      </ul>
    </nav>
    <div className="mt-10 grid border-l border-t sm:grid-cols-2 lg:grid-cols-3">{refresh.state_registration_records.map(state => <Link key={state.state} href={state.path} className="border-b border-r p-5 hover:bg-card focus-visible:outline-2"><h2 className="font-serif text-2xl font-bold">{state.name} <span className="font-mono text-sm">{state.state}</span></h2><p className="mt-3 text-sm text-muted-foreground">{state.registration_action}</p></Link>)}</div></article>;
}
