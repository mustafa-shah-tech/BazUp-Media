# Task 33 — Architecture decision: retain the static stack

**Decision, 21 December 2026:** retain the current HTML/CSS/vanilla JS site. Astro is a reasonable future option, not a current migration requirement.

## Observed baseline

The production site is served by Vercel (canonical `https://www.bazupmedia.online/` returned HTTP 200 and a Vercel response ID). The repository also carries `_headers` for compatible static hosts. At the start of this review, commit `ccdffa92710af9ea6eb62869f1735b1d3bcf4336` contains 15 canonical public HTML pages, plus the 404 and brand-kit utility pages. There is no framework dependency, backend, or database. The dependency-free Node source suite passes all 87 tests. HTML, metadata, JSON-LD, navigation and contact fallback are present without client-side rendering.

| Criterion | Existing static site | Astro static output |
| --- | --- | --- |
| Maintainability | Repeated navigation/footer and business values are the identified pain points; shared authoring tooling can resolve them without changing HTML delivery. | Components, layouts, and content collections would streamline authoring at larger scale. |
| Build complexity | Files can be served directly; zero runtime npm packages; existing Vercel deployment and rollback are simple. | Introduces a Node build, dependencies and lockfile; requires build/output settings and dependency maintenance. |
| Hosting | Existing raw HTML and asset paths work with static hosting. | Static output is compatible in principle, but the deployment configuration and all legacy .html paths would need verification. |
| Performance | Self-hosted fonts, responsive WebP, and measured asset caching; no runtime framework. | Can deliver minimal JS, but migration alone does not prove faster delivery. |
| Accessibility / SEO | Existing static semantic markup, unique canonical metadata, 15-route sitemap, noindex utility pages and no-JS fallbacks. | Can preserve equivalent output provided all routes, metadata and user flows pass regression. |
| Security | Small public attack surface; inquiry opens WhatsApp; no persistent client records. | Static output is similarly low risk; build dependencies add supply-chain maintenance. No framework alone provides secure admin access. |

The [Universal Development Playbook](https://github.com/mustafa-shah-tech/Universal-Development-Playbook/blob/main/standards/01-architecture.md) recommends static-first and retaining an existing stack unless evidence justifies migration. Astro's component/build model is documented in its [official guide](https://docs.astro.build/en/basics/astro-components/). This decision is about the current project's needs, not a claim about a particular Astro version or benchmark.

## Acceptance and implications

- Preserve the 15 canonical URLs, metadata, sitemap, public rates, branding, no-JS navigation and WhatsApp handoff.
- Use dependency-free, build-time/shared-fragment authoring for Task 34, with deterministic drift checks; browsers still receive static HTML. No additional client requests.
- Keep the existing hosting configurations; no platform or paid service change.
- Reassess Astro if approved blog/content volume makes the static authoring workflow demonstrably inadequate. Reassess backend requirements separately for Tasks 39–44.
- If migration becomes necessary, prototype on a separate branch with pinned dependencies; compare exact output routes, metadata, build reproducibility, browser behavior and controlled performance. Roll back by redeploying the previously verified static revision.

**Verification:** compare the documented baseline to repository structure and run `node --test tests/*.test.cjs`, `node scripts/sitemap.cjs --check` and `git diff --check`. No migration or production feature introduced by this decision.
