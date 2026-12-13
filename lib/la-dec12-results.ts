// Louisiana December 12, 2026 U.S. House runoffs, exactly as the Secretary of State
// reports them (election 345). Read 2026-12-13 19:38 UTC from the SOS results data
// behind https://voterportal.sos.la.gov/Graphical:
//   Data?blob=20261212/RacesCandidates_Multiparish.htm (race 71423, 71424 names)
//   Data?blob=20261212/Votes_Multiparish.htm (vote totals, precincts reporting)
//   Data?blob=ElectionDates.htm (12/12/2026: ResultsOfficial "0", so unofficial)
// Candidate names and party labels are the SOS "Desc" strings. Shares are rounded
// to whole percent, as the SOS page shows them. No race calls: the SOS outcome is
// null until results are official. Replace with the official count after promulgation.
export const LA_DEC12_RESULTS = {
  source_url: 'https://voterportal.sos.la.gov/Graphical',
  official: false,
  read_at: '2026-12-13T13:38:00-06:00',
  read_label: 'December 13, 2026, 1:38 p.m. CT',
  races: [
    {
      contest: 'U.S. Representative, 5th Congressional District',
      precincts_reporting: 791, precincts_expected: 791, absentee_reporting: 24, absentee_expected: 24,
      choices: [
        { name: '"Gabe" Firment (REP)', votes: 83499 },
        { name: 'Patricia "Pat" Moore (DEM)', votes: 60718 },
      ],
    },
    {
      contest: 'U.S. Representative, 6th Congressional District',
      precincts_reporting: 541, precincts_expected: 541, absentee_reporting: 11, absentee_expected: 11,
      choices: [
        { name: 'Chauna Banks (DEM)', votes: 62091 },
        { name: 'Blake Miguez (REP)', votes: 80132 },
      ],
    },
  ],
} as const;
