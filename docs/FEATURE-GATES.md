# External verification and advanced feature implementation gates

**21 December 2026 — proposed technical scope, not client approval or production activation.**

The static website continues operating with the existing WhatsApp handoff. No new provider, database, account, tracking script, private route, or customer collection is activated by this record. The user authorized continuation of the roadmap without routine confirmations; obligations that specifically depend on the client, credentials, pricing or actual integration evidence remain open.

## Task 26 — Google Search Console

The 15 canonical routes and the existing sitemap/robots checks are available. The Search Console connector inventory for the available primary account did not include a Search Console property; direct Search Console browser access led to the public sign-in page. Do not invent ownership, sitemap submission or indexing evidence.

Required: a client-authorized verified property for the exact canonical domain. Review its sitemap listing and latest processing; if needed submit `https://www.bazupmedia.online/sitemap.xml` using an authorized account. Inspect homepage, Services, and representative service detail URLs; record Google-selected canonical, robots/fetch verdict, last crawl and indexing state. No immediate indexing or rank guarantee.

## Task 30 — analytics

Current site inquiries open WhatsApp; that click is **not** a delivered lead or a sale. Production tracking is not activated. No connected GA4 property for this project was available in the inspected connector inventory.

Candidate A: host-integrated [Vercel Web Analytics](https://vercel.com/docs/analytics), which offers traffic/page/referrer reporting and describes cookie-free anonymized collection. [Custom events](https://vercel.com/docs/analytics/custom-events) require an eligible plan; [event pricing and retention](https://vercel.com/docs/analytics/limits-and-pricing) must be checked against the actual commercial project before activation. Candidate B: client-owned GA4, only if its more detailed measurement and associated consent/privacy requirements are approved. No plan, region, legal basis or budget is assumed.

Proposed measurement: pageviews and visits by public route; referrer/acquisition summary; optional `consultation_cta_click` and `whatsapp_handoff` with a stable public service ID and no free-form attributes. Exclude contact form entries, names, phone, email, inquiry text, full URL query strings, fine geolocation, test traffic and advertising IDs. Do not label clicks confirmed leads. Obtain client ownership, budget, consent/legal basis and retention decisions; update the privacy notice before activation. Verify actual provider events, consent states, duplicates, missing/blocked requests, performance, and no PII in requests. No new analytics accounts or requests until then.

## Proposed architecture for Tasks 39–44

Keep the static site public and separate the approved authenticated service/admin origin and its storage. Evaluate client-owned managed identity/database versus a small server-side service only after the business confirms budget, retention, operating responsibility and integration access. A browser-only admin panel or localStorage is not authorization or private storage. Avoid deploying a demo backend, sharing credentials, or storing real inquiry data in this public repository.

| Task | Proposed scope | Dependency/decision needed |
| --- | --- | --- |
| 39 Secure admin | Managed identity, MFA, individual owner/staff roles, server-side authorization, recovery, audit logs, no public admin signup | Named client owner/staff, identity provider, hosting, account recovery and access model |
| 40 Inquiries | Validated capture or manual WhatsApp-origin entry, status workflow and auditable history; keep public WhatsApp available | Approved channel, required fields, consent, retention/deletion, notification policy and approved Task 39 |
| 41 Portfolio/content | Draft/review/publish/archive with versioned revisions and validated media; preserve concept labels | Authorized editors/reviewers, content provenance, storage limits, publication approval |
| 42 Analytics dashboard | Protected read-only metrics with date ranges, definitions, freshness/errors and no invented data | Verified Task 30 provider and approved Task 39 roles, reporting data/API access |
| 43 Blog | Static article pages built from approved published revisions, unique slugs, previews only for authorized users, sitemap/metadata | Editorial scope, real copy/bylines, publication rights and approved Task 41 workflow |
| 44 Consultation booking | Time-zone-aware request/reservation, conflict and retry safety, clear confirmation/cancellation states | Approved hours, duration, timezone, availability source, cancellation rules and notification/calendar access |

### Candidate data model (proposed, no production schema)

- Identity: provider subject ID linked to admin membership (owner, editor, inquiry operator, analyst); explicit role grants and revocation. No public signup.
- Inquiry: generated ID, approved minimum contact fields, service ID, source/status, submitted/updated timestamps, idempotency key, retention deadline; status history with actor and change reason. Minimize free text. Do not import WhatsApp conversations automatically.
- Content revision: kind (portfolio/blog), immutable revision ID, owner/author, canonical slug, draft/published/archived status, validated plain text/structured blocks, approved media references, concept attribution and publication timestamp. Unique canonical slug; no draft in public output; publishing selects a reviewed revision atomically.
- Analytics: query aggregate source data read-only; record metric definition/date range/freshness and permission, not raw visitor identity.
- Booking: slot resource and UTC start/end, display timezone, approved contact fields, idempotency token and state. An atomic reservation constraint must prevent overlapping live reservations; retry returns the prior result. A request is not a confirmed booking.
- Audit: immutable actor, action, resource identifier, time and redacted change metadata; access restricted. Backups, restore rehearsal and data lifecycle must be approved.

### Flows and acceptance, in numbered order

**39:** login/MFA → role-gated dashboard → action with server authorization → logout/revocation. Test anonymous, disabled and wrong-role access for every API, including direct ID access; expired session, CSRF, rate limits, safe redirects, recovery and audit. Client-owned identity recovery only; no demo credentials in production.

**40:** consent/validated inquiry or authorized manual capture → idempotent creation → staff search/filter → status with history → retention/authorized deletion. Reject invalid/overlong fields, duplicate retry, cross-role read/write and raw HTML; test outage/clear failure, no contact details in logs/analytics, and existing WhatsApp fallback. Notifications only after approval.

**41:** authorized editor creates draft → review → publish revision → roll back/ archive. Tests: unapproved concept never becomes a real result, no draft leakage via URLs/API/cache/sitemap, safe plain text and image allowlist with size/signature checks, no executable rich media, rollback and permissions. Test publication revision, deleted assets and duplicate slugs.

**42:** authorized reader selects time range → data source returns real aggregates → dashboard displays definitions, period, freshness and counts or clear empty/error state. Check date boundaries/timezone, source reconciliation, inaccessible private exports, failed provider requests, no fabricated samples in production, accessible labels and responsive behavior.

**43:** editorial author prepares real content with byline and reviewed slug → preview authorized draft → publish → generated listing/article/canonical/sitemap and links. Test unauthenticated drafts not reachable, safe markup, unique slug, stable URLs, invalid publication blocked, rollback to prior revision and accessible headings.

**44:** visitor chooses approved availability → enters minimum fields → server validates time and performs transactional conflict check → confirmed reservation or explicit pending request → authorized cancellation. Test timezone conversion (proposed Asia/Karachi only until confirmed), boundary times, overlapping requests, replay/idempotency, cancellation, unavailable provider, notification privacy, outage and keyboard/no-JS fallback.

### Release gate

Before any advanced implementation goes live: owner approval of requirements, roles and costs; provider access; data flow/privacy review; threat model; default-deny permissions; private no-store responses; validation and abuse limits; secret management; synthetic staging fixtures; production migration/restore rehearsal and deployment rollback. Use the [Universal Development Playbook security standard](https://github.com/mustafa-shah-tech/Universal-Development-Playbook/blob/main/standards/05-security.md). Record task-by-task real evidence. The public site must not expose an insecure placeholder admin or collect data before approval.
