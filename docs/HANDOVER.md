# BazUp Media — operations and handover

## Current deployment contract

- Public agency site, static HTML/CSS/JavaScript; 15 canonical public pages and four noindex utility pages.
- Production canonical origin: https://www.bazupmedia.online/. Vercel is the observed live host. `vercel.json` is the production header configuration; `_headers` mirrors policies for compatible hosts.
- The root files are ready to serve with no public runtime packages or database. Dev-only Playwright is pinned in `tests/package-lock.json`. Use Node 22+ and Python 3.
- Public metadata and hrefs must stay aligned with the canonical domain; preserve 404 status, robots and sitemap. Concept work remains labelled and testimonials remain hidden without genuine approved evidence.

## Routine edits

1. Check the latest clean `main`, the [roadmap](../REMAINING-TASKS.md), client scope and [stack decision](STACK-DECISION.md).
2. Shared nav/mobile nav/footer/floating action/favicon/font markup: edit `scripts/partials/*.fragment`; per-page HTML remains the checked-in static output.
3. Approved business name/tagline, WhatsApp, email, social profiles, founder, three plans, eleven catalogue entries and nine consultation choices are inventoried in `scripts/business.json`. Change only approved data. Confirm the generated data, JSON-LD, metadata, contact routes, brand-kit text and copy; a rebrand/domain migration is a separate reviewed task, not a simple setting change.
4. Unique page copy and metadata: edit the appropriate root HTML. No personal records, credentials, tokens, passwords, unpublished client content, or private logs in the public repository.
5. Run `npm --prefix tests run sync`, `npm --prefix tests run check`, `npm --prefix tests test`, and review the diff. Update sitemap lastmod only on materially changed public content, using a verified date.
6. For a new route: assign canonical/noindex as appropriate, update internal links and tests, check accessibility and discoverability. Maintain known routes and map real replacements.

## Local tests

```sh
npm ci --prefix tests --ignore-scripts
npm --prefix tests test
npm --prefix tests run check
npx --prefix tests playwright install chromium firefox webkit
python3 -m http.server 8080 --bind 127.0.0.1
```

With the server running in another terminal, execute `TEST_BROWSER=chromium node tests/mobile-browser.cjs` and repeat with `firefox` and `webkit`. Use PowerShell environment variable syntax on Windows. Run `node tests/security-browser.cjs` separately (it starts its own loopback server). No real WhatsApp message is sent; only synthetic form data is used.

## Release and rollback

- Separate branch/PR, scoped commit and green source + three-engine browser CI; confirm branch head before merging. Check preview response policy and no regressions. Do not weaken the gate to make a failing case pass.
- After merge check matching main CI, production HTTP status (home, service routes, contact and unknown 404), exact changed file content, security/cache headers, canonical/robots/sitemap and critical phone/desktop journeys. Record timestamp, SHA, run URL and limitations.
- If deployment fails or contact/navigation breaks, revert the scoped commit or redeploy the last verified Vercel release. Do not force-push. Verify live responses and regression suite after rollback. Asset cache may take an hour to refresh.
- Hold external/advanced feature activation until the client approves provider, budgets, data handling, users/roles and deployment.

## Security policy and limitations

The header policy denies framing, object embeds, HTML form submission, base injection, executable inline scripts, third-party script/connect sources and unneeded camera/microphone/geolocation/payment APIs. Existing inline CSS is intentionally allowed for the existing static design and brand templates; an eventual style cleanup can tighten it. All scripts and fonts are local. The stationery print action now uses an external local JS file. Current HSTS is provided by Vercel; no new domain-wide HSTS/preload or DNS policy is introduced because full subdomain coverage has not been independently established.

Test the exact staged headers in Chromium, including allowed assets and synthetic inquiry, and negative tests for inline execution and framing. Production verification is independent. CSP is defense in depth, not an application authorization layer or security certification. Sources: [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [Vercel headers](https://vercel.com/docs/project-configuration/vercel-json#headers).

## Client handover

Keep GitHub, hosting, registrar, future Search Console/analytics, and any approved database/identity accounts owner-controlled with MFA and recovery. Do not transmit credentials in public records. Record billing/renewal ownership, backup/restore objectives for any later data-backed feature, access revocation procedure and a support/escalation contact. The current site does not store inquiry records; WhatsApp delivery requires the visitor to press Send. Third-party app availability and physical-phone verification are separate from automated tests.

The [remaining roadmap](../REMAINING-TASKS.md) and [advanced feature decision record](FEATURE-GATES.md) distinguish verified work from external dependencies.
