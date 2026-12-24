// The dated research edition (content-package.json, October 20) keeps its
// wording as published in the download. Pages must not repeat it as a current
// instruction after November 3, so each sentence has a past-tense version here.
// A sentence without one fails the build instead of reading as advice.
const PAST = new Map([
  ['The ordinary registration deadline has passed.', 'Registration for the November 3, 2026 election has closed.'],
  ['In-person registration remains available through Election Day; location, identification and ballot rules apply.', 'Registration for the November 3, 2026 election has closed. In-person registration was available through Election Day.'],
  ['Check the registration deadline for your method.', 'Registration for the November 3, 2026 election has closed. The deadline depended on the method.'],
  ['The mail and online cutoffs have passed; in-person registration remains available through October 23.', 'Registration for the November 3, 2026 election has closed. In-person registration was available through October 23.'],
  ['Online or in-person same-day registration remains available through Election Day. Registration on or after October 21 requires voting in person; check the Nevada ID and residence rules.', 'Registration for the November 3, 2026 election has closed. Same-day registration was available through Election Day, and anyone registering on or after October 21 had to vote in person.'],
  ['Same-day registration is available during early voting through October 31; it is generally unavailable on Election Day.', 'Registration for the November 3, 2026 election has closed. Same-day registration was available during early voting through October 31.'],
  ['Voter registration is not required; eligibility and identification rules still apply.', 'Voter registration is not required; eligibility and identification rules still apply.'],
]);

export function pastRegistration(action) {
  const past = PAST.get(action);
  if (!past) throw new Error(`No past-tense wording for registration note "${action}"`);
  return past;
}

/** The state guide fragment opens with the same sentence as the package record. */
export function pastStateGuide(html, action) {
  if (!html.includes(`<p>${action} `)) throw new Error(`State guide does not open with "${action}"`);
  return html.replace(`<p>${action} `, `<p>${pastRegistration(action)} `);
}
