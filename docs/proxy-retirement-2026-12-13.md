# The Cloudflare proxy retirement: what it is and why it waits

> **Update 2026-12-16: the proxy is already retired.** Read from the
> Cloudflare and Vercel APIs: on 2026-12-10 at 04:16 UTC the apex `A` record
> was set to `76.76.21.21` and `www` to a `CNAME` for `cname.vercel-dns.com`,
> both DNS-only, with the comment "Vercel midterm-hub direct (cutover
> 2026-12-09)". The Worker `midtermwatch-vercel-proxy` has no Custom Domains,
> no routes and `workers.dev` off; the script itself is still deployed (last
> changed 2026-11-20) as the rollback. Vercel reports both domains verified
> and not misconfigured, with `www` redirecting to the apex with a 308. Every
> production verification run since has passed against Vercel directly. The
> note below was written on 2026-12-13 from the repo's `cloudflare/` config,
> which still lists the Custom Domains, and missed that the cutover had
> happened.
>
> **Do not run `wrangler deploy` in `cloudflare/`**: its `routes` would
> re-attach both Custom Domains and put the proxy back in front of Vercel.
> **2026-12-16:** PR #107 merged (the gate verified `serving: vercel`,
> `dpl_3sHdDEjgw1GeJ2nPTVyayJ6RawQz`) and the Worker script was deleted on
> Kevyn's OK. `cloudflare/` stays because tests import its redirect logic;
> its routes are now empty so it cannot re-attach the domains.

Checked 2026-12-13 for workflow row SU-3. Nothing here was changed. This note
explains the item and does not retire anything.

## What "proxy retirement" means

`midtermwatch.com` reaches readers through the Cloudflare Worker
`midtermwatch-vercel-proxy` (`cloudflare/`). It holds the apex and `www` as
Cloudflare Custom Domains and fetches every page from
`https://midterm-hub.vercel.app`. "Retiring the proxy" means detaching that
Worker so Vercel serves `midtermwatch.com` directly.

PR #96 (merged 2026-12-10) was the first step. It moved the Worker's
uppercase `/states/XX` → `/states/xx/` 308 redirects into `vercel.json`, so
Vercel can do that job itself.

## What the Worker still does that Vercel would have to take over

| Worker job (`cloudflare/src/worker.js`) | After retirement |
| --- | --- |
| Serves the apex and `www` as Custom Domains | Add both domains to the Vercel project and repoint DNS. This is an owner-only DNS change |
| `www` → apex 308, `http` → `https` 308 | Vercel domain settings (PR #96 says the `www` redirect is set there) |
| Uppercase state paths → lowercase 308 | Already in `vercel.json` (PR #96) |
| Edge cache: HTML 60 s, `/results/` 30 s | Vercel's own CDN caching. HTML is `max-age=0` today |
| **Stale fallback:** keeps a day-old copy of each page and serves it if Vercel throws, times out after 8 s or returns a 5xx (`x-mw-stale`) | **No equivalent.** This is the only resilience the site loses |
| Rewrites `Location` headers from the Vercel host to the canonical host | Not needed once Vercel serves the canonical host |

## Why it is not retired now

1. **DNS is owner-only** (ops-brain `AGENTS.md`: nobody edits DNS but the
   owner). Retirement means removing the Worker's Custom Domains and pointing
   the apex and `www` at Vercel, in that order and in one sitting.
2. **The release gate depends on the Worker.** `scripts/verify-production.mjs`
   checks the Worker's cache and stale-fallback paths (`x-mw-stale`, the
   cache-bypass query) and the `www` 308. Its checks have to change in the same
   release, or every later merge fails production verification.
3. **Losing the stale fallback costs resilience.** There is no live results
   traffic now (the last runoff was 2026-12-12), so this cost is lowest from
   here until the next election cycle.

## Order of work, when Kevyn decides to retire it

1. A PR that makes `verify-production.mjs` accept direct Vercel serving: no
   Worker headers, with the `www` 308 coming from Vercel. Done 2026-12-16: the
   gate now records `serving` (`worker` or `vercel`) in its receipt, retries
   while the two are mixed, and a manual run can demand one host with the
   `expect_serving` input (`MW_EXPECT_SERVING`). Push runs require `vercel`.
2. Owner: add `midtermwatch.com` and `www.midtermwatch.com` to the Vercel
   project `midterm-hub`. Then remove the Worker's two Custom Domains and set
   the DNS records Vercel shows.
3. Run production verification by hand (workflow_dispatch on `main`, with
   `expect_serving: vercel`) and read
   the apex, `www`, `http://` and `/states/LA` by hand.
4. Keep the Worker script deployed with no routes for a week as the rollback,
   then delete it.
