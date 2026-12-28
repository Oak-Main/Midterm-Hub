// Louisiana December 12 runoff totals officially announced by the Secretary of State
// in the December 28, 2026 election proclamation. Separate certificates were not verified.
// The December 13 unofficial snapshot is preserved in the official-updates event history.
export const LA_DEC12_RESULTS = {
  source_url: 'https://classifieds.theadvocate.com/louisiana/public-notices/legal-legal-legal-legal-legal-legal-legal-legal-legal/AC1E05191dfca00286eQuc1EC64C',
  official: true,
  certification_verified: false,
  published_at: '2026-12-28',
  published_label: 'December 28, 2026',
  races: [
    {
      contest: 'U.S. Representative, 5th Congressional District',
      choices: [
        { name: '"Gabe" Firment (REP)', votes: 83500 },
        { name: 'Patricia "Pat" Moore (DEM)', votes: 60719 },
      ],
    },
    {
      contest: 'U.S. Representative, 6th Congressional District',
      choices: [
        { name: 'Chauna Banks (DEM)', votes: 62126 },
        { name: 'Blake Miguez (REP)', votes: 80176 },
      ],
    },
  ],
} as const;
