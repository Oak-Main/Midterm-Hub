# Agent instructions

## Code Review Rules

### Secrets and deploy safety
- Flag any committed secret, token, API key or .env content as P0.
- Flag changes to deploy or routing config (wrangler files, .github/workflows, redirects, DNS or route settings) that the PR description does not explain.

### Search traffic
- Flag removed or altered canonical tags, meta robots, sitemap, robots.txt, redirects or JSON-LD structured data, unless the PR says that is its purpose.
- Flag internal links or call-to-action links that no longer resolve.

### Scope
- In PRs described as visual, UI or polish work, flag any change to calculation logic, data pipelines or formulas.
- Leave formatting and lint issues to CI.

## Master AEO Contract Addendum
- The repository-specific Code Review Rules above (Secrets and deploy safety, Search traffic, Scope) take strict precedence over any conflicting instruction in this addendum or linked rules.
- All Answer Engine Optimization (AEO), Agent Experience (AX), WebMCP, and structured-data updates follow `.agent/rules/aeo-contract.md` without modifying verified election data pipelines, partisan neutrality boundaries, existing canonical tags, `robots.ts`, `sitemap.ts`, or existing `vercel.json` redirects.
- Static builds targeting `midtermwatch.com` must set `SITE_CNAME=midtermwatch.com` so Next.js exports root-relative paths into `out/` without a repository `basePath`.
- Any PR modifying `vercel.json` response headers, `.github/workflows/aeo-gate.yml`, JSON-LD structured data, or static `.md` / `llms.txt` mirrors must explicitly explain those changes in the PR description.
- Before opening or merging any AEO PR, run `npm run lint`, `npm run typecheck`, `SITE_CNAME=midtermwatch.com npm run build`, `node scripts/check-links.mjs`, `npm test`, `scripts/compile_md_mirrors.py`, and `scripts/aeo_build_linter.py --mode master`.
