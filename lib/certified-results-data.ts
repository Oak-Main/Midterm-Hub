import statewidePayload from '@/content/election-night/statewide-candidates.json';
import { officialUpdates } from '@/lib/election-night-data';
import { certifiedResults, type ResultOffice, type StatewideCandidates } from '@/lib/certified-results';
import { refresh } from '@/lib/refresh';

// Reading an unreadable or contradictory certified total throws, which fails the build.
const { results, withoutTotals } = certifiedResults(officialUpdates, refresh.house_races, statewidePayload as Pick<typeof statewidePayload, 'senate' | 'governors'> as StatewideCandidates);
const governorNotes: Record<string, string> = statewidePayload.governor_notes;

export const certifiedFor = (office: ResultOffice, key: string) => results.find(row => row.office === office && row.key === key);
export const certifiedWithoutTotalsFor = (office: ResultOffice, key: string) => withoutTotals.find(row => row.office === office && row.key === key);
export const governorNote = (state: string) => governorNotes[state] ?? null;
