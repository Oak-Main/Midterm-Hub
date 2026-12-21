// Point to the dated source tables so the navigation never duplicates vote counts.
export function december15Special(state: string) {
  switch (state.toUpperCase()) {
    case 'IA':
      return {
        anchor: 'iowa-senate-district-11-results',
        label: 'Iowa Senate District 11',
        description: 'Unofficial December 15, 2026 Iowa Senate District 11 results across Marion and Warren counties. See state and county sources and the November 3 election archive.',
      };
    case 'AR':
      return {
        anchor: 'arkansas-senate-district-18-results',
        label: 'Arkansas Senate District 18',
        description: 'Unofficial December 15, 2026 Arkansas Senate District 18 results. See the districtwide count, original sources and the November 3 election archive.',
      };
    default:
      return undefined;
  }
}
