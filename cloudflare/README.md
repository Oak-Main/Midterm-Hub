# Cloudflare domain edge (retired)

> **Retired.** Since the 2026-12-10 DNS cutover Vercel serves
> `midtermwatch.com` directly, and the Worker script was deleted on
> 2026-12-16. This code is kept because tests import its redirect logic.
> Its routes are empty; do not deploy it. See
> `docs/proxy-retirement-2026-12-13.md`.

The site is built and deployed by v0/Vercel at `midterm-hub.vercel.app`.
This Worker attaches the Cloudflare-managed `midtermwatch.com` zone to that
deployment while keeping `https://midtermwatch.com` as the canonical URL.

Deploy from the repository root:

```sh
npx wrangler deploy --config cloudflare/wrangler.jsonc
```

Cloudflare Custom Domains create the DNS records and TLS certificates for the
apex and `www` hosts. Requests to `www` are permanently redirected to the apex.
