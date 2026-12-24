// Voting instructions for one-off local elections. `ends` is the last day the
// instructions apply; after it the page folds the notice away and says it is
// over, without waiting for an edit. Completed-election records are not notices.
export type LocalNotice = { file: string; state: string; ends: string; title: string; after: string };

export const localNotices: readonly LocalNotice[] = [
  { file: 'local/miami-dade-january-26-special-elections.html', state: 'FL', ends: '2027-01-26', title: 'Miami-Dade special elections, January 26, 2027',
    after: 'Voting in these elections has ended. The Miami-Dade Supervisor of Elections posts the results.' },
  { file: 'local/florida-voter-rules-january-2027.html', state: 'FL', ends: '2027-01-26', title: 'Florida voter ID and registration changes for the January 26, 2027 elections',
    after: 'This was written for elections that have ended. Check the current rules with your county elections office.' },
];
export const noticesFor = (state: string) => localNotices.filter(notice => notice.state === state);
