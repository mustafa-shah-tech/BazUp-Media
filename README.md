# BazUp Media

<p align="center"><img src="assets/brand/web/brand-tile.svg" alt="BazUp Media golden eagle" width="96" /></p>

> **Empowering Businesses. Inspiring Entrepreneurs.** — A business growth and educational media company. Digital growth services are available; business education is in development.

A fully static agency website built with Vanilla HTML, CSS, and JavaScript. No runtime framework or production build step. The checked-in HTML is served directly; dependency-free authoring scripts keep shared markup and public business data consistent.

---

## Live Preview

**[www.bazupmedia.online](https://www.bazupmedia.online)**

---

## Project roadmap

See [remaining roadmap checklist](REMAINING-TASKS.md) for the authoritative task status and dependencies, [stack decision](docs/STACK-DECISION.md) for Task 33, and [operations and handover guide](docs/HANDOVER.md) for current development, release and rollback. The [Universal Development Playbook](https://github.com/mustafa-shah-tech/Universal-Development-Playbook) is the engineering reference.

---

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Hero, platform trust strip, services overview, gated testimonials |
| `about.html` | Mission, vision, approved founder, business roadmap and working roles |
| `services.html` | Public monthly rates, package comparison and standalone service catalogue |
| `portfolio.html` | Campaign concepts, illustrative case studies, sample copy and creative capabilities |
| `contact.html` | Contact form + WhatsApp CTA |
| `privacy.html` | Contact form and third-party privacy notice |
| `404.html` | Not-found page (excluded from search index) |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Markup | HTML5 (semantic) |
| Styling | CSS3 (custom properties, flexbox, grid, CSS transitions) |
| Scripting | Vanilla JavaScript (ES6+, IIFE module pattern) |
| Fonts | Self-hosted Plus Jakarta Sans + Inter variable WOFF2 (SIL OFL) |
| Form backend | Custom WhatsApp Redirect (No API required) |
| Hosting | Vercel (canonical production); compatible static hosts with their matching header config |

---

## Project Structure

```
BazUp-Media/
├── *.html              # Public pages, including service detail pages
├── assets/
│   ├── brand/          # SVG logos, web icons, social artwork, and pattern
│   ├── fonts/          # Self-hosted typefaces and licences
│   └── images/         # Responsive homepage and portfolio photography
├── brand-kit/          # Visual brand guide, usage notes, and editable templates
├── css/                # Shared design tokens and page styles
├── js/                 # Navigation, contact form, motion, and testimonials
├── scripts/            # Shared fragments, public data, sitemap and offline checks
├── docs/               # Architecture, handover and gated feature decisions
├── tests/              # Source/browser checks and pinned development dependencies
├── robots.txt
└── sitemap.xml
```

---

## Design System

All visual tokens are defined as CSS custom properties in `css/style.css`:

```css
--bg:        #FAF7F0   /* Ivory background */
--navy:      #0a1628   /* Primary text / dark surfaces */
--gold:      #d4b100   /* Brand accent */
--font-head: 'Plus Jakarta Sans'
--font-body: 'Inter'
```

Shared typography uses relative body, small-text and lead sizes with spacing tokens. The browser's default text size is respected. Gold (#d4b100) remains the brand accent for fills and dark surfaces; dark gold (#6f5900) is used for readable text on light backgrounds. Muted labels and footer text are strengthened, interactive form outlines use a higher-contrast border and WhatsApp uses a darker green for a distinguishable white icon.

The contrast regression tests check palette pairs and rendered normal/large text on all seven pages. The browser suite also checks mobile menus, form controls and responsive layout. These are targeted readability checks, not a full accessibility certification.

---

## Brand assets

Open the [visual brand guide](brand-kit/index.html) or read the [usage guidelines](brand-kit/README.md) for logo downloads, colour, type, messaging, and templates. The simplified eagle carries the original wing shape into a clean silhouette suitable for the site header and small icons. The website pairs the emblem with a live wordmark and corporate tagline. Dark gold (#6f5900) accents the wordmark on light surfaces, and gold (#d4b100) accents it on navy. The emblem is decorative beside the accessible wordmark.

---

## Icon system

Service illustrations, action arrows and FAQ indicators use lightweight inline SVGs with a consistent 24px coordinate grid, 2px rounded strokes and currentColor. Decorative icons are hidden from assistive technology and keyboard focus; labels remain ordinary text. Existing social-platform brand marks are retained. WhatsApp inquiry messages use clear plain-text field labels instead of emojis. No external icon libraries or fonts are needed.

---

## Navigation Features

The navbar (`js/main.js → initNavScroll()`) includes three scroll-driven behaviors:

| Behaviour | Trigger |
|---|---|
| **Shadow** | Appears when `scrollY > 20px` |
| **Compact** (56px height) | Activates when `scrollY > 80px` |
| **Hide on scroll down** | Desktop only, kicks in after `scrollY > 120px` |
| **Reappear on scroll up** | Smooth slide-down on any upward scroll |

Uses `requestAnimationFrame` throttling to prevent jitter. A `±4px` delta deadzone stops micro-scroll flickering. If the mobile menu is open, the nav **cannot** hide.

---

## Motion and accessibility

Short, once-per-visit entrance animations use native IntersectionObserver and CSS, without new libraries. Content stays readable before JavaScript runs and when observers are unavailable. The hero remains fully opaque; cards use brief staggered movement and hover/tap feedback. Reduced-motion preferences disable animations, transitions and smooth scrolling, including preference changes during a visit. The WhatsApp shortcut no longer pulses continuously.

Run the dependency-free motion regression tests with `node --test tests/motion.test.cjs`.

---

## Interactive service cards

Homepage service cards and all five core service cards use native HTML disclosure controls for optional deliverable details. They work with mouse, touch and keyboard without JavaScript. Homepage service links jump directly to the corresponding core service; plan features and WhatsApp links remain unchanged.

Run `node --test tests/*.test.cjs` to check both service-card structure and motion regressions.

---

## Mobile Menu

On screens up to 860px the header stays visible, with a 48px menu toggle. A navy slide-in menu beneath the header scrolls independently, including on short landscape screens. It has clear active-page feedback, high-contrast consultation and WhatsApp links, and 48px social targets.

The menu locks background scrolling, isolates background content, traps keyboard focus, supports Escape, and restores focus when closed or resized. When JavaScript is unavailable, ordinary page navigation remains visible. Mobile form controls use 16px text to avoid unwanted iOS input zoom.

---

## Social Media Handles

| Platform | Handle / URL |
|---|---|
| Instagram | [@bazupmedia1](https://instagram.com/bazupmedia1) |
| TikTok | [@bazupmedia1](https://tiktok.com/@bazupmedia1) |
| Facebook | [bazupmedia](https://facebook.com/bazupmedia) |
| LinkedIn | [bazupmedia](https://linkedin.com/company/bazupmedia) |

---

## Contact

| Channel | Details |
|---|---|
| WhatsApp | [+92 327 088 0908](https://wa.me/923270880908) |
| Instagram DM | [@bazupmedia1](https://instagram.com/bazupmedia1) |
| Email | bazupmedia@gmail.com |

Public business data is maintained in `scripts/business.json`; edit only client-approved values, then run `npm --prefix tests run sync` and `npm --prefix tests run check`. Review the generated HTML, WhatsApp destinations, structured data and prices before committing. Do not put secrets or inquiry records in this public repository.

---

## Contact Form Setup

The contact form is purely frontend and groups contact details and business goals. Name, business, phone and message are required; email and platforms are optional. Platform selections support multiple channels, while "Not yet on social media" is mutually exclusive. After validation a pre-filled WhatsApp conversation opens; the customer reviews and presses Send there. The website does not store or submit the inquiry to its own server. Without JavaScript, fields stay disabled and direct WhatsApp links remain available. No backend, keys or third-party form services are required.

---

## Deployment

Production is [www.bazupmedia.online](https://www.bazupmedia.online), hosted by Vercel. The root contains the static release files; `vercel.json` sets response policies and `_headers` mirrors them for compatible hosts. Keep the production root and published routes unchanged. No server-side environment variables or database are required by the current site.

Use a branch/PR, run the quality gates, verify the preview with synthetic inputs, merge only after passing CI, and check real deployed status, canonical URLs, asset cache and security headers. Roll back to the prior known-good deployment or revert the specific change if smoke checks fail. See [handover](docs/HANDOVER.md).

A GitHub Pages subpath deployment is not an equivalent canonical production environment because root-relative utility routes and response headers differ. Search Console ownership and sitemap processing remain external checks.

---

## SEO

- Semantic HTML5 structure (`<main>`, `<section>`, `<nav>`, `<footer>`)
- Unique `<title>` and `<meta name="description">` on every page
- Absolute canonical URLs per page
- Open Graph + Twitter Card meta on all pages
- `robots.txt` with sitemap reference
- `sitemap.xml` with all 15 indexable canonical pages
- No render-blocking scripts (`main.js` loads at end of body)

---

## Browser Support

The automated matrix tests Chromium, Firefox and WebKit at 320, 360, 390, 768, 844, 860, 861 and 1280 CSS pixel widths; landscape, touch, keyboard, reduced motion, text enlargement and no-JavaScript paths are included. WebKit automation is a Safari-engine check, not certification of physical Safari/iOS/Android devices. No minimum installed browser version or comprehensive accessibility conformance is claimed.

## Local Development

Use Node 22+ and Python 3. Serve the project root in one terminal:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080. In a second terminal:

```bash
npm --prefix tests test
npm --prefix tests run check
npm ci --prefix tests --ignore-scripts
npx --prefix tests playwright install chromium firefox webkit
TEST_BROWSER=chromium node tests/mobile-browser.cjs
TEST_BROWSER=firefox node tests/mobile-browser.cjs
TEST_BROWSER=webkit node tests/mobile-browser.cjs
node tests/security-browser.cjs
```

On Windows PowerShell set `$env:TEST_BROWSER = 'firefox'` before running the browser script (and set it for each engine). Linux CI installs browser OS dependencies with `--with-deps`. The lockfile lives under `tests/` so the public static site has no production npm install or build requirement.

Edit shared fragments in `scripts/partials/`, approved public data in `scripts/business.json`, and unique copy/layout in root HTML. Run `npm --prefix tests run sync` and review the diff before committing. The generator checks for missing or duplicate shared regions instead of silently changing unrelated markup.

---

## Pricing Policy

Approved monthly social media packages are published on `services.html`: Starter PKR 9,000, Growth PKR 18,000 and Premium PKR 30,000 per month. Premium includes ads management; advertising spend is separate. Agree platforms, scheduling, approvals and any extra scope or costs before work begins. Standalone service rates are also published in the Services catalogue, including one-time branding, setup, editing and website work, plus monthly Meta ads management. Extra products cost PKR 75 each on the online catalogue website.

---

## License

Private client project. All rights reserved.

---

## Author

**Mustafa Shah**
Freelance Web Developer — [Fiverr](https://fiverr.com) · [GitHub](https://github.com/mustafa-shah-tech)

Built with clean code and zero dependencies.


## Portfolio samples (Task 17)

The gallery contains two original fictional campaign concepts using AI-generated product photographs and editable HTML design copy, plus a written 15-second reel storyboard. The existing illustrative campaign remains. No client commission, publication or results are claimed. The WebP assets are 840 × 1120 pixels (3:4) and lazy-loaded:

- `assets/images/portfolio/portfolio-cafe-concept.webp` shows a cappuccino and croissant in warm morning light.
- `assets/images/portfolio/portfolio-skincare-concept.webp` shows an unlabeled amber skincare bottle on travertine against sage green.

These images were generated with the built-in image generation tool, without logos or text (copy is composed in HTML). Only add real client samples after confirming permission and provenance. The portfolio displays no invented metrics, testimonials or client attributions.


## Case studies (Task 18)

The portfolio includes two linked illustrative case studies based on the café and skincare concepts. Each documents a hypothetical brief, proposed channel strategy, the actual sample creative already in the gallery, how a real campaign could be measured, and a clear no-results status. These are not commissioned client work, live campaigns, or verified results.

For any future real client case study, verify and record the client's publication permission, campaign dates and objectives, approved creative and platforms, data source, baseline and comparison windows, metric definitions, spend where relevant, and measured outcomes. If publication consent or reliable evidence is missing, do not publish it as a client case study. Keep proposed metrics separate from observed results.


## Genuine testimonials (Task 19)

The homepage testimonial system is prepared but intentionally hidden. The `testimonial-data` JSON array in `index.html` ships empty. `js/testimonials.js` shows the section only when an entry has a boolean `approved: true`, a non-blank quote, and a non-blank attribution. Optional context can identify the approved business or service. Quotes and attribution are rendered as plain text, not injected HTML. Missing, empty or malformed data and disabled JavaScript leave the section hidden. No placeholder reviews, star ratings or review schema are published.

Before publishing any entry:

1. Obtain the original feedback directly from a real customer and verify the engagement. Ask for honest feedback, not a positive review or a predetermined rating.
2. Obtain explicit written publication consent covering the exact quote, attribution, optional business/service context, and website placement. Respect anonymous attribution if the customer requests it.
3. Retain the original message, consent and verification privately outside the public GitHub repository; do not include unpublished customer details in HTML, scripts or commits. Do not materially edit or fabricate quotes or imply measured outcomes without evidence.
4. Add only the approved public fields to the JSON array: `quote` (exact approved words), `attribution` (approved display name), `context` (optional approved text), and `approved` (boolean true). Serialize with a JSON encoder and escape literal less-than characters as `\u003c` before inserting into the HTML script block. The approval flag is a manual publication gate, not independent proof of authenticity.
5. Preview and test the rendered cards on mobile and desktop before deploying. Update the Task 19 empty-production-data assertions and fixture setup when the first approved entry is published (keep the empty/invalid fixture coverage). If consent is withdrawn, remove the entry from the array and redeploy; when the array is empty the entire section disappears. Do not store private evidence or unapproved feedback in the repository history.

Run `node --test tests/*.test.cjs` and the existing browser workflow. Browser fixtures simulate empty, malformed, unapproved and approved content only within the test browser, never in the public site.


## About and working roles (Task 20)

The About page describes BazUp Media’s mission and values, the three areas of work (strategy and account management, content and creative, and campaigns and performance), and how customers can collaborate. Each role links to the corresponding service. These are responsibilities, not named staff profiles or claims about headcount. The page retains the existing consultation CTA and has no invented founders, portraits, credentials, awards, dates, or performance guarantees.

When publishing real team profiles, confirm each person's name, role, biography, relevant credentials and permission to publish any photo or personal details. Keep private verification evidence outside the public repository. Add only approved, accurate profiles; do not use generated or stock portraits to imply a real employee. Review the page and update its assertions when real profiles are added.


## Service descriptions and package comparison (Task 21)

Historical Task 21 baseline (superseded by C03): the services page explained each core service and added plan-fit descriptions, quote links and a responsive semantic table. The Starter, Standard and Premium platform counts, monthly posts and reels, community coverage, content services, stories, reporting and strategy-call descriptions are unchanged. “Not listed” is used where the current offer does not specify a feature, rather than assuming inclusion or exclusion. Existing plan-specific WhatsApp targets are unchanged. No public prices, guaranteed outcomes or new scope commitments are added; paid campaign management and ad spend must be clarified during quotation.

When package terms change, update both the cards and the comparison table together, confirm changes with the business owner, and update the regression assertions.

## Client company profile update (2027)

Client updates C01–C07 are complete. The original improvement roadmap resumed at Task 22 after C07.

| Task | Scope | Status |
|---|---|---|
| C01 | Corporate identity, mission, vision and values | Implemented — verified via pull request checks |
| C02 | Approved founder profile and About page | Implemented — verified via pull request checks |
| C03 | Public monthly PKR pricing and package deliverables | Implemented — verified via pull request checks |
| C04 | Updated digital growth services | Implemented — verified via pull request checks |
| C05 | Educational media and entrepreneurship roadmap | Implemented — verified via pull request checks |
| C06 | Navigation, homepage and SEO/social preview alignment | Implemented — verified via pull request checks |
| C07 | Final end-to-end verification | Complete — live site and automated regression verified |

The client-approved corporate tagline is “Empowering Businesses. Inspiring Entrepreneurs.” The marketing tagline “We Grow Your Sales.” describes a customer-acquisition objective. Refer to the [brand guidelines](brand-kit/README.md) for the eagle and navy, gold, and ivory palette. Describe future initiatives as in development.

C03 publishes the approved monthly rate card, replacing the previous packages and private-quote policy. Cards, comparison rows and WhatsApp inquiry messages match the three approved plans. C02 publishes the approved founder biography on the About page: Muhammad Mudassir Shah, BS Economics student at the University of Malakand, selected for Malakand Entrepreneurship Club leadership (2026–27), based in Batkhela, Malakand. The editorial profile is text-only because no portrait was approved. The three working-role cards remain responsibilities, not named employees; no headcount or client claims are made. The company is described as early-stage. No unapproved portraits, client results or staffing claims. Homepage SEO and social preview imagery are aligned in C06.

### C04 standalone service catalogue

Eleven approved prices from the client company profile: logo/basic branding (PKR 3,000), full branding (7,000), Google Business Profile (1,800), Facebook + TikTok setup (1,500), WhatsApp catalogue + Marketplace (2,500), three reels (1,000), long video up to ten minutes (700), Meta ads management (6,500/month), Starter website (12,000), Business website (20,000), and online catalogue website (30,000, up to 30 products; additional uploads PKR 75 each). Project fees are distinguished from monthly fees. The previous monthly social media plans and five core service anchors remain unchanged. The catalogue specifies approved inclusions, separate costs, account access, third-party verification and the absence of an integrated payment gateway in the catalogue website. Each service has an accurate WhatsApp inquiry link without sending or committing a purchase.

### C05 business pillars and educational roadmap

The About page includes a three-pillar roadmap at `about.html#business-pillars`. Digital Growth Solutions is the current service offer; Business Education & Media is in development with planned Pashto-first content, English subtitles, gradual Urdu expansion and the intended YouTube, Facebook, Instagram and TikTok channels. Planned learning topics cover economics, personal finance, business, entrepreneurship, marketing, technology, case studies and practical skills. Entrepreneurial Development is a future initiative, contingent on demonstrated demand and delivery capacity. No workshops, courses, institutions, outcomes, audiences, monetization or dates are represented as active or confirmed. The profile's aspirational audience target is not used as a public metric. Existing founder credentials, working-role cards and all C03/C04 services are unchanged. Homepage and shared navigation discoverability are aligned in C06.

### C06 homepage, navigation and search presentation

The homepage uses the approved corporate tagline and positions current digital services alongside the explicitly staged roadmap. The catalogue and monthly comparison are directly linked. Desktop, mobile and footer navigation include the roadmap; footer links also include pricing and standalone services. All six canonical pages use consistent, page-specific metadata and a new 1200 × 630 sharing preview using the unchanged official eagle. Homepage Organization structured data contains only established company details. No routes, canonical URLs, sitemap entries, active services or approved pricing were changed. Search and social platforms refresh their own caches.

### C07 final verification (18 December 2026)

Verified the C06 production commit `71cd04cb0df730497eb6aa0bb17324a51ca5ca80` against the approved 2027 company profile. [Production regression run](https://github.com/mustafa-shah-tech/BazUp-Media/actions/runs/50203637042) passed all 52 existing tests, eight viewport sizes (320–1280 px), rendered contrast, keyboard/no-JavaScript navigation, all 14 pricing inquiries, concept portfolio, testimonial gating and contact form handoff without sending a message. The six live pages were visited directly; the roadmap and pricing anchor links worked, published package quantities and all 11 standalone prices matched the profile, the portfolio images loaded, and the 1200 × 630 sharing image loaded. The original eagle blob was unchanged.

C07 refreshes the five materially updated pages’ sitemap last-modified dates to 18 December 2026 while retaining all six canonical URLs and the privacy notice's content date. Adds whole-site local route/anchor, asset, unique-ID, crawl and sitemap regression tests. No client message, purchase or external account change was made; client testimonials remain hidden until approved genuine feedback is available. Search indexing, social sharing cache refresh and external social account ownership are not represented as independently verified.

## Individual service pages (Task 22)

Nine separate, indexable service pages cover the five original core offerings plus branding, digital account setup, video editing and website development approved during C04. Each page explains its audience, deliverables, client preparation, scope limitations, related services and current pricing links. The Services page remains the single source of public prices and inquiry links. All prior routes, catalogue cards and anchor URLs are retained. Each new page has distinct metadata, a canonical URL, breadcrumb, responsive layout, no-JavaScript links, and a sitemap entry. Shared navigation marks Services as the parent location.

Task 22 implemented; verify through the pull request regression checks. Task 23 follows the service pages with a consultation flow improvement.

## Calls to action and consultation flow (Task 23)

Primary consultation actions link directly to the contact form. Each of the nine service detail pages passes only its public service slug as a URL query parameter, and the editable optional selector accepts only matching predefined options. Generic requests start without a preselected service; unknown or ambiguous parameters do not populate the form. The selected option label is included in the plain-text WhatsApp message only when chosen. All fourteen approved price and direct inquiry links, required contact fields, optional email and platforms, validation, no-JavaScript fallback, and no-message-sent status remain unchanged. The consultation is a request, not an automatically confirmed booking. Privacy copy and sitemap are updated accordingly.

Task 23 implemented; verify through pull request checks before proceeding to Task 24.

## Marketing claims review (Task 24)

Reviewed all 16 HTML pages, including titles, search/social descriptions, structured data, service details and public portfolio labels, plus client-side scripts. Corrected claims on Home, Services, Portfolio, Contact and About that could imply unverified outcomes, staffing, response times, a fixed consultation duration, wider paid-ad coverage or reporting irrespective of plan. Meta is the published paid-ad service; Growth and Premium include monthly reporting, and Premium alone includes ads management among the monthly packages. Community response coverage, campaign objectives and deliverables must be agreed; reach, conversions, sales and timing are not guaranteed. No client-approved prices, founder facts, corporate or marketing tagline, or service inclusions were changed.

Keep the approved marketing tagline “We Grow Your Sales.” next to its explicit customer-acquisition objective and no-guarantee qualification. Concept work remains labelled and unmeasured; testimonials remain hidden until real verified customer feedback is approved. Future education and entrepreneurship initiatives remain clearly staged. For any new numerical result, comparative claim, credential, response-time promise, client logo or testimonial, verify the underlying evidence and publication permission first; retain private evidence outside this repository. If evidence is missing, use truthful descriptions of deliverables, objectives or limitations instead.

Run the full unit and responsive browser suites before merging. Task 24 implemented; verify through pull request checks before proceeding to Task 25.

## Structured data (Task 25)

All 15 indexable pages now ship static Schema.org JSON-LD in the HTML head. The homepage keeps its approved Organization identity and adds stable `#organization` and `#website` identifiers, plus WebSite and WebPage markup. About and Contact use their specific WebPage types; Services and Portfolio use CollectionPage, with an ItemList of the nine linked services on Services. Each service page defines its own Service and BreadcrumbList, linked to its canonical WebPage and the same Organization. Privacy uses ordinary WebPage markup; the noindex 404 page has no structured data.

The schema uses existing page titles, descriptions, canonical URLs and visible navigation. It deliberately omits ratings, reviews, unsupported location/address or opening hours, unverified social account ownership, speculative services, price/availability offers and FAQ rich-result claims. Prices remain on the approved visible catalogue; do not duplicate variable scopes or monthly/project rates in markup without a verified mapping. No content, routes, prices or design changed.

Run `node --test tests/*.test.cjs` and the responsive workflow. New schema tests check valid JSON, unique node IDs, resolved local references, accurate visible breadcrumbs and service links, indexability, and the absence of unsupported claims. For further validation use [Schema.org Validator](https://validator.schema.org/), [Google Rich Results Test](https://search.google.com/test/rich-results), and [Google's structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Service and page-type markup provides semantic context, not a promise of rich results, ranking, indexing or a Knowledge Panel. Search Console submission and broader visibility work are separate.

Task 25 implemented; verify through pull request checks before proceeding to Task 26.

## Google search visibility (Task 26)

Improved the homepage search title and lead to identify the actual digital marketing offer and approved Batkhela, Malakand location. The Services page and nine service-detail pages have descriptive, differentiated title links and meta summaries based on current services and public catalogue terms. Open Graph, Twitter and WebPage/Service JSON-LD stay in sync. Corporate tagline, concept labels, founder identity, future-initiative status, approved prices and all URLs remain unchanged. The 15 canonical pages are reachable through ordinary HTML links, included in robots-discoverable sitemap and indexable at source; 404 remains excluded. No invented locations, search volumes, rankings, reviews or keyword-stuffing.

### Search Console verification checklist

1. Use the client-authorized Google account at [Search Console](https://search.google.com/search-console). Prefer an existing verified domain property for `bazupmedia.online`; if only a URL-prefix property is verified, use the exact canonical prefix `https://www.bazupmedia.online/`. Do not add or replace ownership verification records without permission.
2. In Sitemaps, submit or confirm the existing canonical sitemap `https://www.bazupmedia.online/sitemap.xml`. Record the submission date, processing status and discovered URLs. A successful submission is not the same as indexing.
3. Inspect the canonical home and Services URLs plus representative new service pages. Check live availability, indexing permission and Google-selected canonical where available. Request indexing only for priority updated URLs when warranted; repeated requests do not accelerate crawling.
4. Monitor Page indexing for exclusions and Search performance for real impressions, clicks, CTR and queries. Compare like-for-like periods after data has accumulated; do not infer ranking or indexing from a public site-search result alone.

Sources: [Google SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [request recrawling](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Google determines indexing and search appearance; results are not guaranteed.

Task 26 website implementation and tests cover on-site search readiness. Search Console ownership, sitemap processing, and actual Google indexing require separate evidence from the client-authorized property.

## Image and font optimization (Task 27)

- Preserve original campaign and concept images, intrinsic dimensions, captions and alt text. Responsive WebP derivatives (480/768px campaign; 420px posters) are selected using native `srcset` and `sizes`. Keep the home hero eager with high fetch priority and portfolio images lazy. Header logos stay eager; footer logos are lazy.
- Replace duplicate Google Fonts stylesheets and CSS import with self-hosted Inter and Plus Jakarta Sans variable WOFF2 fonts (300–800 weights, Latin and extended Latin). Preload only the two primary Latin fonts; keep `font-display: swap` and system fallback for unsupported characters. Both fonts ship their original SIL OFL licenses under `assets/fonts/`. Source: Google Fonts CSS API, Inter v21 and Plus Jakarta Sans v12, with license files from the Google Fonts repository (`ofl/inter/OFL.txt` and `ofl/plusjakartasans/OFL.txt`).
- Measured encoded image sizes: original hero 86,646 bytes; 480px 28,286 bytes (67% smaller); 768px 49,896 bytes (42% smaller). Café poster 59,284 → 20,922 bytes; skincare poster 57,812 → 20,612 bytes (both about 65% smaller). Actual transfer depends on screen width and pixel density; no claimed Lighthouse or real-user performance score.
- Verification: source tests check image widths and byte budgets, local font declarations and licenses, loading attributes; browser suite checks actual mobile image selection and font loading before existing responsive regressions. Task 26 external Search Console verification remains pending.

## Page-specific social sharing previews (Task 28)

All 15 canonical pages have unique, static 1200 × 630 PNG share previews. The homepage uses the brand-kit card in `assets/brand/social/share-card.png`. The 14 inner pages use navy, ivory and gold cards with page-specific copy. The Portfolio card identifies concept work and the About card describes business education as in development.

Open Graph and Twitter metadata reference the same absolute URL and descriptive image alt for each page; Open Graph declares the PNG type and dimensions. The images are for link previews, not additional visible-page downloads. Cards are committed under `assets/social/`. To regenerate/update the cards, edit the page copy map in `scripts/generate-social-previews.py`, then run that script with Python and Pillow built with WOFF2-capable FreeType. It writes the PNGs and matching image/alt metadata; the homepage remains untouched.

Run `node --test tests/*.test.cjs` and the responsive browser workflow. Tests verify 15 distinct paths, image hashes and alt descriptions; PNG signature, dimensions and size budgets; canonical/title/description alignment; HTTP content type and successful browser decoding. External social platforms may cache previously shared images: their refresh/debug tools and actual preview rendering are separate from website-side verification.


## Sitemap and crawl discovery (Task 29)

The XML sitemap lists the 15 indexable canonical HTTPS URLs and retains the reviewed per-page modification dates. Removed legacy priority and change-frequency hints (Google does not use them). The 404 page and the brand-kit guide and two editable templates are deliberately excluded and retain their existing noindex metadata. robots.txt still allows crawling of public pages and resources, including the noindex pages so crawlers can see their directives; it advertises the canonical sitemap URL. robots.txt is not access control.

When adding, removing or moving a public page, set its single absolute canonical URL (or noindex for a utility page), run `node scripts/sitemap.cjs --write`, review the resulting diff, and update lastmod only for significantly changed pages with a verified date. New URLs have no fabricated lastmod. Run `node scripts/sitemap.cjs --check` and `node --test tests/*.test.cjs`; update the regression inventory when intentionally changing the public page count or noindex utility routes. The generator includes canonical nested HTML pages, rejects ambiguous or mismatched canonicals, and excludes development directories. The hosted browser suite verifies robots and sitemap HTTP responses, XML parsing, canonical pages and noindex exclusions.

References: [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing). Sitemap discovery is not proof of Google indexing; the authorized Search Console verification in Task 26 remains pending.

## Repeat-navigation performance (Task 31)

Vercel and Netlify cache fonts, image derivatives and web-brand assets for one hour in browsers. Stable filenames are not immutable; allow up to one hour for changed assets to refresh. HTML, CSS, JavaScript, crawl files and social previews retain host defaults. Existing responsive images, local fonts and resource priorities are unchanged.

Production baseline (21 December 2026): HTML/CSS/JS already served Brotli-compressed; representative fonts, image and web-brand asset responses had `max-age=0, must-revalidate`. The controlled Chromium benchmark uses the same repository files and local HTTP server for each policy, measuring repeat-navigation network requests, revalidations and response-body bytes on mobile and desktop. It is not a live latency or Core Web Vitals measurement. PageSpeed Insights API returned a quota error; no Lighthouse score or real-user improvement is claimed. Run `node --test tests/*.test.cjs` and the hosted browser workflow; confirm the deployed cache headers independently.
