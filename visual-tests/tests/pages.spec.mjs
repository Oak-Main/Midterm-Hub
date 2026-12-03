import { test } from "@playwright/test";
import { argosScreenshot } from "@argos-ci/playwright";

// The homepage, then the first entries of sitemap.xml.
const PAGES = [
  ["home", "/"],
  ["states", "/states/"],
  ["methodology", "/methodology/"],
  ["data", "/data/"],
  ["about", "/about/"],
  ["sources", "/sources/"],
];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

// Hidden during capture so a screenshot only changes when the design changes:
// ad slots, embeds, and anything showing today's date or live numbers.
const HIDE_CSS = `
  ins.adsbygoogle, [id^="google_ads"], [id^="div-gpt-ad"], [data-ad-slot],
  iframe, time, [data-visual-test="transparent"] { visibility: hidden !important; }
`;

// A fixed "today", so countdowns and date-dependent sections render the same on every run.
const FIXED_NOW = new Date("2026-12-01T12:00:00-08:00");

for (const [name, path] of PAGES) {
  test(`${name} (${path})`, async ({ page, baseURL }) => {
    await page.clock.setFixedTime(FIXED_NOW);
    // Only the local build is loaded: analytics, ads and other third-party requests are blocked.
    await page.route("**/*", (route) =>
      route.request().url().startsWith(baseURL) ? route.continue() : route.abort(),
    );
    await page.goto(path, { waitUntil: "networkidle" });
    await argosScreenshot(page, name, { viewports: VIEWPORTS, argosCSS: HIDE_CSS });
  });
}
