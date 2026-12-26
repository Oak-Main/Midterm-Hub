// Voting instructions for one-off local elections. `ends` is the last day the
// instructions apply; after it the page folds the notice away and says it is
// over, without waiting for an edit. Completed-election records are not notices.
export type LocalNotice = { file: string; state: string; ends: string; title: string; after: string };

export const localNotices: readonly LocalNotice[] = [
  { file: 'local/miami-dade-january-26-special-elections.html', state: 'FL', ends: '2027-01-26', title: 'Miami-Dade special elections, January 26, 2027',
    after: 'Voting in these elections has ended. The Miami-Dade Supervisor of Elections posts the results.' },
  { file: 'local/florida-voter-rules-january-2027.html', state: 'FL', ends: '2027-01-26', title: 'Florida voter ID and registration changes for the January 26, 2027 elections',
    after: 'This was written for elections that have ended. Check the current rules with your county elections office.' },
  { file: 'local/sc-senate-specials-2027.html', state: 'SC', ends: '2027-04-06', title: 'South Carolina Senate Districts 31 and 10',
    after: 'Voting has ended. See the election authority linked in the notice for further information.' },
  { file: 'local/maine-senate-29-2027.html', state: 'ME', ends: '2027-03-09', title: 'Maine Senate District 29 · March 9, 2027',
    after: 'Voting has ended. See the election authority linked in the notice for further information.' },
  { file: 'local/strawberry-point-2027.html', state: 'IA', ends: '2027-01-12', title: 'Strawberry Point City Council vacancy · January 12, 2027',
    after: 'Voting has ended. See the election authority linked in the notice for further information.' },
];
export const noticesFor = (state: string) => localNotices.filter(notice => notice.state === state);
