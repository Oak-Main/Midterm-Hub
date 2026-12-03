import { expect, test } from "@playwright/test";
import { argosScreenshot } from "@argos-ci/playwright";

// Keep the pilot at six scenes / twelve images. The H1 identifies each real page.
const PAGES = [
  ["home", "/", /Every race\.\s*Every deadline\.\s*Follow the sources\./],
  ["states", "/states/", "Your state. Your voting routes."],
  ["methodology", "/methodology/", "Evidence before certainty."],
  ["data", "/data/", "Built to be inspected."],
  ["about", "/about/", "An election reference you can inspect."],
  ["sources", "/sources/", "Follow every source."],
];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

// Hide third-party placements and explicitly marked volatile regions only.
// Election dates and source-check dates stay visible for baseline review.
const HIDE_CSS = `
  ins.adsbygoogle, [id^="google_ads"], [id^="div-gpt-ad"], [data-ad-slot],
  iframe, [data-visual-test="transparent"] { visibility: hidden !important; }
`;

// A fixed "today", so countdowns and date-dependent sections render the same on every run.
const FIXED_NOW = new Date("2026-12-01T12:00:00-08:00");

// Temporary test-only negative control: only the two home captures should change.
// Never merge this diagnostic outline into the pilot suite.
const HOME_OUTLINE_CONTROL =
  "main { outline: 6px solid #ff00ff !important; outline-offset: -6px !important; }";

for (const [name, path, heading] of PAGES) {
  test(`${name} (${path})`, async ({ page, baseURL }) => {
    await page.clock.setFixedTime(FIXED_NOW);
    // Only the local build is loaded: analytics, ads and other third-party requests are blocked.
    const origin = new URL(baseURL).origin;
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status(), `${path} must serve the real page`).toBe(200);
    await expect(page).toHaveURL(new URL(path, baseURL).href);
    await argosScreenshot(page, name, {
      viewports: VIEWPORTS,
      argosCSS: name === "home" ? `${HIDE_CSS}\n${HOME_OUTLINE_CONTROL}` : HIDE_CSS,
      // Argos calls this for each viewport, preserving the existing image names.
      beforeScreenshot: async () => {
        const h1 = page.getByRole("heading", { level: 1 });
        await expect(h1).toBeVisible();
        await expect(h1).toHaveText(heading);
        const { width, contentWidth } = await page.locator("html").evaluate((html) => ({
          width: html.clientWidth,
          contentWidth: Math.max(html.scrollWidth, html.ownerDocument.body.scrollWidth),
        }));
        expect(contentWidth, `${path} overflows at ${width}px`).toBeLessThanOrEqual(width + 1);
      },
    });
  });
}
