# BazUp Media — Remaining roadmap checklist

**Status as of 21 December 2026:** 36 of 44 original tasks fully verified (81.8%). Seven of the 15 tasks outstanding at the start of this work are verified; eight remain externally blocked: Tasks 26, 30 and 39–44. Client updates C01–C07 were handled separately and do not change the original 44-task count.

- [x] Tasks 01–25 — completed in the original roadmap.
- [x] Tasks 27–29 — complete; [Task 27 PR #34](https://github.com/mustafa-shah-tech/BazUp-Media/pull/34), [Task 28 PR #35](https://github.com/mustafa-shah-tech/BazUp-Media/pull/35), [Task 29 PR #36](https://github.com/mustafa-shah-tech/BazUp-Media/pull/36).

- [x] Task 31 — complete; [PR #38](https://github.com/mustafa-shah-tech/BazUp-Media/pull/38) and [benchmark stabilization PR #39](https://github.com/mustafa-shah-tech/BazUp-Media/pull/39).

Previous verified baseline: [Task 29 commit `86e7ab33e883e9c12a7168e4f20099c4c93329ef`](https://github.com/mustafa-shah-tech/BazUp-Media/commit/86e7ab33e883e9c12a7168e4f20099c4c93329ef). Production CI [50262104834](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50262104834) passed; live sitemap and robots.txt returned HTTP 200 and matched the committed files exactly.

## How to use this checklist

Process one numbered task at a time; Tasks 26, 30 and 39–44 remain explicitly blocked on external access or client decisions. The owner directed continuation without routine confirmations; record external blockers and continue independently available work. Do not mark a task complete based on partial implementation, a mock, a deployment without verification, or an unsupported assumption. If the next task is blocked, record the missing approval/access and continue independent work. Update each task with exact commit, PR, tests, production status and remaining limitations before proceeding.

The [Universal Development Playbook](https://github.com/mustafa-shah-tech/Universal-Development-Playbook) is the applicable engineering reference. Preserve existing brand assets, current public pricing, approved founder profile, all 15 canonical public URLs, noindex utility pages, and the existing WhatsApp inquiry flow. Keep concept case studies explicitly labeled; testimonials stay hidden until genuine, approved customer feedback is available. Do not invent metrics, customer information, social proofs or services.

No paid service, new production database, tracking provider, security rule, third-party integration or new client-facing workflow is authorized merely by this checklist. Obtain the required client approval, account access and budget before activation. Use staging/synthetic data and preserve a rollback path.

## Master remaining tasks

- [ ] Task 26 — Google search visibility (partially verified)
- [ ] Task 30 — Add website analytics
- [x] Task 31 — Optimize loading speed
- [x] Task 32 — Perform cross-browser and mobile testing
- [x] Task 33 — Consider migrating to Astro
- [x] Task 34 — Create reusable website components
- [x] Task 35 — Centralize business information and settings
- [x] Task 36 — Add security headers
- [x] Task 37 — Set up automated testing and GitHub Actions
- [x] Task 38 — Improve README and project documentation
- [ ] Task 39 — Secure admin portal
- [ ] Task 40 — Customer inquiry management
- [ ] Task 41 — Portfolio and content management
- [ ] Task 42 — Analytics dashboard
- [ ] Task 43 — Blog system
- [ ] Task 44 — Online consultation booking

## Outstanding verification

### Task 26 — Google search visibility (partially verified)

- [x] On-site SEO titles, descriptions, canonical metadata and internal discoverability improved.
- [x] Website-side sitemap and robots.txt verified in Task 29.
- [ ] Obtain access to the client-authorized verified Search Console property.
- [ ] Confirm ownership and sitemap submission/processing; submit the canonical sitemap if appropriate and authorized.
- [ ] Inspect the homepage, Services page and representative service URLs; record indexing status, crawl permissions and Google-selected canonical where available.
- [ ] Record actual indexing evidence or outstanding processing/exclusions; do not claim guaranteed rankings or indexing. Finish the task only when the agreed external checks are verified.

**Blocker:** authorized Google Search Console access and real external evidence. On 21 December, the available connector inventory did not include a Search Console property and direct access arrived at the sign-in page; no property or indexing status was claimed. Website-side completion: [PR #33](https://github.com/mustafa-shah-tech/BazUp-Media/pull/33).

## Phase: SEO, analytics and performance

### Task 30 — Add website analytics

**Deferred:** client authorization, provider choice and measurement scope remain pending. No analytics tracking was activated. User directed proceeding to Task 31. On 21 December the available connector inventory did not include GA4 access; the [feature-gates document](docs/FEATURE-GATES.md) records candidate providers, minimal events, ownership, privacy, cost and verification prerequisites.

- [ ] Audit existing measurement and choose a client-approved provider with appropriate privacy controls, ownership, cost and data retention.
- [ ] Agree measurement goals: traffic, page views, acquisition sources and relevant conversion events such as WhatsApp or inquiry CTA clicks.
- [ ] Integrate only approved, minimal measurement; exclude contact details, message content, other personal data and internal/preview traffic where practical.
- [ ] Update privacy disclosure and applicable consent controls before activation.
- [ ] Verify event delivery, no duplicate events, no personal data leakage, and no material performance or contact-flow regression. Record genuine dashboard/test evidence.

### Task 31 — Optimize loading speed

- [x] Record a reproducible mobile/desktop performance baseline on representative production pages (including Core Web Vitals where real field data exists).
- [x] Audit remaining render-blocking requests, CSS/JS, caching, compression, resource priorities and unnecessary requests; preserve the verified responsive WebP and self-hosted fonts from Task 27.
- [x] Apply measured, justified improvements without removing accessibility or functionality.
- [x] Compare before/after results under equivalent conditions; record lab versus field evidence separately and confirm production performance and regression tests.

**Verified 21 December 2026:** [implementation commit `1bbb95e`](https://github.com/mustafa-shah-tech/BazUp-Media/commit/1bbb95e2d6ede4d63b36d384a06ff772593e179a) and [benchmark fix `cf757ab`](https://github.com/mustafa-shah-tech/BazUp-Media/commit/cf757ab0c2b10dd5fc939df66c6e2bbbdf2f8dbb). 87 source tests passed; corrected Chromium mobile (390px) and desktop (1280px) comparison: 17 → 6 scoped network requests, 11 → 0 revalidations, equal body bytes (243,177 mobile; 167,615 desktop) on the four-route repeat-navigation workload. The initial main run found a timing-dependent desktop comparison; the follow-up forces equal decoded image workloads in the test and preserves production lazy loading. Production HTTP 200 verified for all nine sampled URLs; fonts/images/web-brand max-age=3600, HTML/CSS/JS/robots/sitemap/social preview max-age=0. Fixed filenames may remain cached for one hour. PageSpeed API quota prevented Lighthouse/field metrics; no Core Web Vitals or actual load-time claim. Final production CI: [50713415933](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50713415933) passed.

### Task 32 — Perform cross-browser and mobile testing

- [x] Established the Chromium, Firefox and WebKit regression matrix (desktop, mobile-sized emulation and landscape).
- [x] Verified 15 public pages at eight widths; keyboard focus, touch navigation, contrast, reduced motion, mobile menu and no-JS paths; added all 16 root pages at 200% root text size and 404 return navigation.
- [x] Verified pricing, service routes, portfolio, contact validation and synthetic WhatsApp handoff without sending messages.
- [x] Fixed enlarged-text reflow on homepage, Services, Contact, Portfolio and the 404 page. Stabilized lazy-image decode verification for Firefox.

**Verified:** [PR #41](https://github.com/mustafa-shah-tech/BazUp-Media/pull/41), [main commit `56d3dcd`](https://github.com/mustafa-shah-tech/BazUp-Media/commit/56d3dcd60617b8a30d92a9a775620759f2eb9eb8), [PR CI 50789911654](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50789911654) and [main CI 50790330772](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50790330772) all three engines passed. Local Chromium 141.0.7390.37 and Firefox 142.0.1 confirmed 16-page enlarged-text reflow and touch, and the full Chromium/Firefox regressions passed. Production HTTP files `css/home.css`, `css/pages.css` and `404.html` matched the merged content by SHA-256. Physical Safari/iOS/Android devices, platform-specific clipboard features, full browser zoom and accessibility certification were not tested; WebKit is an engine test, and the 200% check is root text enlargement, not pinch zoom.

## Phase: architecture, quality and documentation

### Task 33 — Consider migrating to Astro

- [x] Compare the current static stack against Astro using maintainability, build complexity, hosting compatibility, security, accessibility and SEO requirements.
- [x] Document a decision and measurable benefit; retain the existing stack if migration is not justified.
- Not applicable: no Astro prototype or migration was justified.
- [x] Verify equivalent builds, routing, performance, SEO and browser regressions before any migration; if declined, record the reviewed decision and evidence.

**Verified:** [architecture decision](docs/STACK-DECISION.md), reviewed baseline of 87 passing source tests, 15 canonical static pages and working static hosting. Retained vanilla HTML/CSS/JS because there was no demonstrated benefit to a framework migration; Astro prototype and migration are not applicable to the chosen decision. Reassess if approved future content scale warrants it. No hosting/runtime dependencies changed.

### Task 34 — Create reusable website components

- [x] Identify repeated navigation, footer, CTA, service cards, metadata and shared layout code.
- [x] Choose a maintainable reuse approach compatible with the approved Task 33 stack; avoid unnecessary client-side templating for crawlable pages.
- [x] Refactor incrementally, retaining accessibility, responsive behavior and page-specific content.
- [x] Verify rendered output, links, metadata, reusable behavior, tests and production deployment.

**Verified:** six reusable static fragments, deterministic component generator/check across 15 public pages, unchanged rendered content except non-visible comments/whitespace. No runtime templating. Final source and three-engine browser regression passed; all 15 canonical production HTML bodies matched the merged files by SHA-256.

### Task 35 — Centralize business information and settings

- [x] Inventory business name, tagline, approved founder profile, contact details, public prices, services, social links and public metadata.
- [x] Establish a single validated source for shared public business information and clearly separate private configuration/secrets.
- [x] Preserve approved values, concept labels and public pricing; eliminate inconsistent duplicates without inventing information.
- [x] Verify generated/rendered pages, JSON-LD, social metadata, contact destinations and tests against the source of truth.

**Verified:** [public business settings](scripts/business.json), generator and drift tests for nine services, three package prices, 11 standalone rates, approved contact/founder information, pricing/CTA consistency and metadata. Approved values and noindex utility pages preserved; page-specific content remains local. All 15 production canonical files matched the merged files.

### Task 36 — Add security headers

- [x] Audit actual HTTPS response headers on the canonical website and both supported hosting configurations.
- [x] Establish suitable CSP, MIME-sniffing, framing, referrer and permissions controls; evaluate HSTS only after domain/subdomain and HTTPS readiness is confirmed.
- [x] Deploy restrictive rules incrementally with staging and a rollback strategy; avoid unnecessary wildcard permissions.
- [x] Verify real production responses, negative security checks, allowed fonts/images/scripts and inquiry integrations; record remaining security limitations.

**Verified:** equivalent Vercel and Netlify security configuration; five headers (CSP, MIME-sniffing, framing, referrer and permissions) present on all 22 canonical/asset/error probes including the expected HTTP 404. Netlify deployment preview checked independently. Existing provider HSTS remained unchanged (max-age=63072000 on canonical production); no preload/subdomain expansion. Loopback Chromium tests with the configured headers covered 11 routes, local assets, mobile menu, synthetic WhatsApp inquiry, stationery print and blocked inline script/framing. Inline styles remain permitted for existing print layouts; no analytics or external script permissions introduced. Vercel branch preview required sign-in, but canonical public deployment was verified. Not a full penetration test.

### Task 37 — Set up automated testing and GitHub Actions

- [x] Audit and preserve the existing working source-test and browser-regression workflow.
- [x] Add missing checks as justified: lint/syntax, build, link/metadata validation, accessibility, security and relevant integration or cross-browser coverage.
- [x] Configure reliable PR and main gates, reproducible dependencies, least-privilege workflow permissions and useful failure logs.
- [x] Verify a passing run, an intentional failing test on a safe branch, and restored success; document the exact commands and CI evidence.

**Verified:** 102 source tests, 682 local link/asset/anchor references across 19 HTML files, JS syntax, shared fragment/data and sitemap drift checks; pinned dev-only Playwright 1.56.1, lockfile, least-privilege PR/main gates and reproducible install. npm audit found no known vulnerabilities at verification time. [Intentional draft failure 50791508569](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50791508569) failed exactly one deliberate test and skipped browser jobs; probe removed. [Restored PR CI 50791605774](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50791605774) passed Chromium, Firefox and WebKit. [Merged main CI 50792066996](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50792066996) passed all gates.

### Task 38 — Improve README and project documentation

- [x] Refresh architecture, project structure, setup, local development and hosting instructions to match the actual approved stack.
- [x] Document page routes, sitemap generation, brand assets, public business settings, analytics/privacy, contact workflow and any environment variables without exposing secrets.
- [x] Add testing, release, rollback, troubleshooting and client handover instructions. Link the master checklist and relevant playbook guidance.
- [x] Verify the documented commands on a clean checkout, review links and ensure the instructions accurately reflect production.

**Verified:** [README](README.md), [operations/handover](docs/HANDOVER.md), [stack decision](docs/STACK-DECISION.md), [external and advanced feature gates](docs/FEATURE-GATES.md). Verified documented install/check/security/source commands from a clean checkout; final CI and production HTTP evidence recorded. Handover covers ongoing maintenance, release/rollback, troubleshooting and limits. Client ownership/access and data policy for advanced features remain outstanding.

## Phase: advanced client features (approval and architecture dependent)

The [feature-gates document](docs/FEATURE-GATES.md) now records proposed workflows, dependencies, data model and acceptance criteria for each task. Tasks 39–44 are not authorized to introduce a backend or collect client data until the business requirements, ownership, roles, storage/retention policy, cost, security design and deployment plan are approved. Preserve the current public site if these prerequisites are not met. Complete appropriate security, privacy and accessibility acceptance gates for each feature.

### Task 39 — Secure admin portal

- [ ] Confirm approved admin users, roles, identity provider, hosting/database architecture, recovery process and permissions.
- [ ] Implement secure authentication and server/data-layer authorization using default-deny policies, session protection, least privilege and audit logging.
- [ ] Protect all private pages/APIs and sensitive records; never rely on a hidden URL or frontend checks as authorization.
- [ ] Verify authorized and unauthorized access, session expiry, recovery, role enforcement, abuse protections and safe deployment with synthetic data.

### Task 40 — Customer inquiry management

- [ ] Confirm approved inquiry channels, required/optional fields, statuses, retention, access and notification preferences.
- [ ] Implement validated inquiry capture, secure storage, duplicate/abuse prevention and authorized admin workflow without breaking existing public WhatsApp contact.
- [ ] Provide search, filtering, status changes and history; protect contact details and avoid unnecessary data collection.
- [ ] Verify end-to-end capture, retries, permissions, state changes, data handling, notifications if approved and customer-facing feedback.

### Task 41 — Portfolio and content management

- [ ] Define approved editable content, media rules, authorship, review and publication workflow.
- [ ] Provide secure draft/publish/update/archive controls with validation and rollback/history.
- [ ] Preserve clear concept-work attribution; permit real case studies/testimonials only with verified content and approval.
- [ ] Verify access controls, uploads, draft visibility, published rendering, metadata/sitemap updates, and recovery from invalid edits.

### Task 42 — Analytics dashboard

- [ ] Agree dashboard audience, approved metrics, data sources, freshness and permissions; depend on verified Task 30 analytics.
- [ ] Use actual data with clear definitions, date filters and empty/error states; avoid invented numbers or exposed client information.
- [ ] Protect administrative analytics access and exports; handle attribution/consent limitations honestly.
- [ ] Verify totals against the source, date filters, authorization, failure handling, responsive layout and performance.

### Task 43 — Blog system

- [ ] Confirm editorial scope, ownership, approved content, author attribution and publishing workflow.
- [ ] Implement accessible articles, listing, stable slugs, drafts and preview/publish controls using the approved architecture.
- [ ] Include unique metadata, appropriate structured data, internal links, canonical URLs and sitemap updates; do not publish placeholder or misleading content.
- [ ] Verify draft privacy, safe content rendering, public article URLs, SEO, accessibility, admin permissions and publishing rollback.

### Task 44 — Online consultation booking

- [ ] Confirm business availability, duration, time zone, booking/cancellation rules, contact fields and approved calendar/notification integration.
- [ ] Implement accessible booking or request flow, availability validation, conflict prevention, safe retry handling and confirmation/cancellation.
- [ ] Protect customer data and admin access; avoid claiming a slot is confirmed until it is actually reserved.
- [ ] Verify booking, duplicate/conflicting requests, cancellation, time-zone handling, notifications if approved, failure recovery and real client-approved production workflow.

## Completion / handover gate

- [ ] All 44 original tasks have recorded verified outcomes; any declined optional implementation has a documented approved decision.
- [ ] Outstanding external verification and client approvals are resolved or explicitly recorded as outstanding (do not claim 44/44 while blocked).
- [ ] Production regression, deployment, security/privacy, accessibility and performance evidence is recorded, with real metrics distinguished from lab/mock results.
- [ ] Repository documentation, ownership/access, recovery/rollback and client handover are current.

**Quality release evidence:** [PR #42](https://github.com/mustafa-shah-tech/BazUp-Media/pull/42), [merged main commit `046b504`](https://github.com/mustafa-shah-tech/BazUp-Media/commit/046b504b69a4b9b25f10bfde0e39968ee7fcc9f2), [main CI 50792066996](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50792066996). All 21 expected HTTP 200 responses matched the corresponding merged files exactly by SHA-256, and an unknown URL returned HTTP 404. All 22 responses served the configured five security headers. Sampled font/image/brand asset rules retained their one-hour cache. No client message sent, no tracking activated and no private/customer data stored.

**Remaining:** eight externally gated tasks. Task 26 needs client-authorized Search Console property access; Task 30 needs analytics scope, provider ownership, budget and privacy approval; Tasks 39–44 require approved admin/identity/storage architecture, roles, retention, content and booking policies (see [advanced feature gates](docs/FEATURE-GATES.md)). The public site remains functional and the roadmap must not be marked 44/44 until these gates are satisfied and verified.
