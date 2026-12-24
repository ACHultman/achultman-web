# Security and accessibility audit

## Reporting a vulnerability

Use the [contact form](https://hultman.dev/contact) to report an affected URL and a brief summary of the issue. Please avoid posting sensitive details in public issues.

The public contact record is [security.txt](https://hultman.dev/.well-known/security.txt). Review its contact details and renew `public/.well-known/security.txt` before its October 1, 2027 expiry.

## Audit record

Reviewed October 11, 2026. This records the repository changes and local verification, not a certification or a production penetration test.

## Method and scope

What this repo does: A public personal site serves professional information, Notion articles/books/bookmarks, browser-based lab demos, and an email contact form. The audit assumes normal personal-site traffic and a modest, editor-managed CMS collection; it does not assume hostile users can edit Notion.

Applied [Ponytail](https://github.com/dietrichgebert/ponytail) (`9b58c1ffb790c075ca32e70a89cf1d80588f4abf`) audit/refactoring guidance and [Trail of Bits skills](https://github.com/trailofbits/skills) (`442fc9d6c89b1e937e6f7a477e7071ea75fcbea4`): audit-context-building, sharp-edges, and variant-analysis. Traced public inputs through API handlers, Notion reads, rendering, image loading, analytics, and email; inspected related variants; added regression checks for confirmed risks.

Reviewed the Next.js Pages Router application, middleware, dependencies, CI, public pages, and labs. Initial browser checks used a local production build with saved public article fixtures. Follow-up hosted checks exercised live public Notion content and Redis read rate limiting; their release-specific evidence is recorded in the PR. No real email was sent. SMTP delivery, credential rotation, firewall rules, and repository protection changes remain outside this audit. The existing CodeQL workflow was re-enabled after GitHub disabled it for inactivity, and the project's preview toolbar was disabled as described below.

## Findings addressed

Severity reflects this site's threat model. CMS findings require control of content or an upstream response; they are not presented as anonymous write access to Notion.

| Priority                 | Finding and previous behavior                                                                                                                                                                                             | Change and evidence                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| High                     | Rate limiting treated a missing IP as loopback and bypassed it. Contact used the general limiter, which failed open on errors. The Upstash SDK can also return `success: true` on timeout.                                | Shared limiter fails closed on exceptions and timeout results. No IP/header can select a production bypass. Contact independently enforces 5 attempts per 10 minutes before SMTP; read APIs allow 5 per 10 seconds. Unit tests cover denial, timeout, failure, missing/loopback identities, and no SMTP delivery when denied.                                                                 |
| High, CMS-dependent      | Book rendering fetched arbitrary CMS cover URLs on the build/ISR server, followed redirects, and buffered the entire response to calculate dimensions. The image optimizer also accepted overly broad remote hosts.       | Removed server-side dimension fetching. HTTPS CMS images load in the visitor's browser; only local assets use the Next.js optimizer. A regression test rejects any server fetch during book generation; a production request to optimize a remote URL returns 400.                                                                                                                            |
| High, CMS-dependent      | The third-party Notion renderer forwarded URLs and reinterpreted plain text as Markdown-like links/media. This introduced an additional path for unsafe protocols and malformed text; embeds produced unsandboxed frames. | Replaced it with explicit React rendering and a centralized protocol/credential/control-character check. Plain text stays text, safe structured links remain links, and media embeds become labeled links. Production CSP denies frames and arbitrary inline scripts. Tests cover malicious structured URLs, Markdown-like text, escaping, lists, and tables.                                 |
| Medium                   | An unused public chat endpoint still offered billable model access even though no current site page imported the chat interface.                                                                                          | Removed the endpoint, orphaned components/hooks, OpenAI configuration, and AI/Markdown dependencies after the owner confirmed removal if unused.                                                                                                                                                                                                                                              |
| Medium, defense in depth | The Notion service depended on callers to enforce database membership/publication; nested document limits applied per node without a shared budget.                                                                       | The service now checks configured database membership, archive/trash status, and publication before reading bodies. Nested reads share limits of 50 requests and 2,000 blocks, in addition to existing depth/pagination limits. Tests cover the service boundary and a wide nested document. Current routes already checked published membership; no preexisting draft disclosure is claimed. |
| Medium                   | Missing CSP left fewer browser defenses against injected scripts. Permission defaults also disabled the shader lab's intended microphone feature.                                                                         | Production scripts require the same origin, the exact Chakra bootstrap hash, or the explicit Vercel analytics host. Inline handlers, eval, objects, arbitrary frames, and embedding this site are denied. Microphone permission is limited to the shader route and still requires browser consent. Production checks verify injection blocking, hydration, and persisted theme switching.     |
| Medium                   | Dependency and CI maintenance gaps increased supply-chain exposure.                                                                                                                                                       | Removed unused dependencies, upgraded affected packages/tooling, aligned Next.js tooling, pinned workflow actions to verified commit SHAs, disabled persisted checkout credentials, modernized CodeQL, and added full dependency/unit/type/accessibility CI gates. See the development-tool follow-up below.                                                                                  |

Contact also requires `application/json`, rejects invalid/oversized input, retains a honeypot, escapes HTML, removes subject line breaks, and disables Nodemailer file/URL access. It sends only to the configured owner address; visitors control only the validated reply address and message. Simple cross-site form submissions are rejected. There is no credentialed user session or permissive CORS policy on this endpoint.

## Accessibility and usability changes

- Added/retained clear primary headings, proper book/bookmark heading levels, semantic table headers with scope, native lists, and descriptive form/control labels.
- Replaced clickable noninteractive elements and nested link/button controls with keyboard-operable buttons or links. Bookmark filters expose selection with `aria-pressed`; AST and regex controls work with Enter/Space.
- Added keyboard alternatives for chart inspection and neural-network training-point input. Tables can be focused and scrolled.
- Fixed foreground, button, badge, and focus contrast through light/dark semantic theme tokens. Decorative separators are hidden from assistive technology.
- Respected reduced-motion preferences, disabled automatic agent-flow playback, and paused the shader animation for reduced motion.
- Moved focus to the contact confirmation after successful submission, so removing the form does not lose keyboard focus.
- Let footer link columns collapse as text grows, preventing horizontal overflow at 320px with 200% text size.
- Removed duplicate derived tag-filter state and unused rendering/chat code to reduce maintenance work.

Automated axe checks target WCAG 2.0/2.1/2.2 A and AA rules on 29 routes in both themes, including the current consulting page, plus a keyboard interaction flow, eight interactive-state checks, and twelve mobile checks (79 cases total). Pa11y provides a second check of 10 main routes. Neither tool proves full WCAG conformance. Informative article images still require author-supplied descriptive captions; complex visual labs need manual screen-reader, high-zoom, and interaction review beyond these automated checks.

## Verification

Reproduce with Node.js 24 and the committed npm lockfile:

```bash
npm ci
npx playwright install chromium webkit
npm test
npm run typecheck
npm run lint
npm audit --audit-level=low
NOTION_PREVIEW_MODE=true npm run build
NOTION_PREVIEW_MODE=true npm run start
# In another terminal:
PLAYWRIGHT_BASE_URL=http://localhost:3000 npm run a11y -- --workers=2
npm run a11y:pa11y
VERCEL_ENV=preview npx --no-install lhci autorun --config=.lighthouserc.js --collect.numberOfRuns=1
# Use an HTTPS production preview for Safari, or stop this server and test development:
npx playwright test --project='Desktop Chrome' --project='Mobile Chrome' --project='Mobile Safari'
```

Safari upgrades localhost resource requests under the production HTTPS policy. The production desktop/mobile run used a temporary local TLS proxy with a self-signed certificate trusted only by the test context. Plain HTTP production preview results in Safari are not meaningful.

The production preview is deliberate: development permits framework inline/eval scripts, so it cannot verify the production CSP. SMTP and rate-limit behavior are exercised with mocks and fail-closed production requests rather than real messages.

Final results:

| Check                                                  | Result                                                                                                                                                                                                              |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Security/content/contact/tooling/calculator unit tests | 35 passed; SMTP and Redis are mocked                                                                                                                                                                                |
| TypeScript                                             | Passed, including a check without generated `.next` types                                                                                                                                                           |
| ESLint                                                 | Passed with `--max-warnings=0`; removed the unused ToolCard import, typed the Emotion document wrapper, and narrowed reading-time input safely                                                                      |
| Production build                                       | Passed with explicit public preview fixtures; 38 pages generated                                                                                                                                                    |
| Desktop Chrome, Mobile Chrome, Mobile Safari journeys  | 57 passed against the HTTPS production preview, including current consulting/search/calculator behavior and 200% text reflow                                                                                        |
| Accessibility regression suite                         | 79 passed against the local production preview, including the current consulting page; zero reported axe violations in the tested states                                                                            |
| Pa11y WCAG AA                                          | 10/10 main routes passed                                                                                                                                                                                            |
| Lighthouse CI with Lighthouse 13.5.0                   | All assertions passed on six local production routes; one run per route, preview thresholds, provided throttling                                                                                                    |
| Production security checks                             | Injected inline script blocked; hydration/theme persistence/article rendering worked; remote optimizer returned 400; missing Redis returned uncached 503 even with a loopback header; non-JSON contact returned 415 |
| Full dependency audit                                  | 0 advisories, including development dependencies; clean npm install verified                                                                                                                                        |
| Patch whitespace check                                 | Passed                                                                                                                                                                                                              |

These results cover the checked-in public article snapshots and locally available pages. Books/bookmarks had no connected live database; URL/rendering boundaries also have fixture-based regression tests. Live content and provider connections need their own deployment verification.

## Repository-quality follow-up

The October 11 follow-up upgrades Next.js to 16.4, React to 19.3, ESLint to 10.12 with flat configuration, the Notion SDK to 5.27, and Node types to 24. The deprecated KV wrapper is replaced with Upstash Redis; complete legacy credential pairs remain supported. Notion's data-source API now verifies that an explicitly selected source belongs to its configured database, and rejects ambiguous multi-source databases. Existing publication, membership, pagination, and nested-read boundaries remain tested.

Unused UI, duplicate algorithms, obsolete type shims, and their dependencies were removed after tracing imports from route entry points. Compression, neural-network training, and shader rendering now have separate components/controllers. Regression tests cover Unicode round trips, training outcomes, frame cancellation, shader pause/resume and GPU cleanup, and microphone permission resolving after unmount. Keyboard preset controls and dark hover contrast were corrected.

Formatting, zero-warning lint, types, tests, and the full dependency audit are enforced in CI. A new secret-free production-build browser job runs Chromium and WebKit with local HTTPS and explicit public content fixtures. Production uses Next's supported webpack mode because Turbopack's inline bootstrap conflicts with the existing CSP. The script policy was not broadened to accommodate it. The architecture document explains the temporary ESLint peer overrides and the decision to retain Chakra 2.

Local verification for this follow-up uses a clean `npm ci`, 54 unit tests, 139 browser cases (79 accessibility and 60 user journeys), and a 38-page production build. Release-specific connected Notion, Redis, CSP, and production evidence belongs in the follow-up PR. Automated accessibility checks do not establish full WCAG conformance or replace manual assistive-technology review.

The first full CodeQL analysis after merging the stack into `main` identified two alerts in the article ISR error logger: an externally controlled format string and log injection. The logger now emits a fixed message without interpolating the requested slug or upstream error. The original exception still propagates so failed regeneration preserves the last successful article. The ISR regression test verifies that a slug containing format specifiers and forged log lines cannot enter the application log.

## Dependency results and remaining risks

`npm audit` reported 66 advisories before changes (1 critical, 31 high, 24 moderate, 10 low). After changes, `npm audit --omit=dev` reports **zero production advisories**. This is an advisory database result, not a claim that the application has no vulnerabilities.

The first pass left 22 development-tool advisories. The follow-up on October 11 resolved those as well: **the complete npm dependency tree now reports zero advisories**, including development and production packages. No audit findings are suppressed or omitted. A clean `npm ci` and full `npm audit --audit-level=low` verify the lockfile.

The upstream tool packages still select older transitive releases, so the root manifest contains scoped, pinned overrides:

| Consumer                        | Replacement                                                                                                                                           | Compatibility check                                                                                                                                  |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next ESLint plugin              | Replace `fast-glob` with [tinyglobby 0.2.17](https://github.com/SuperchupuDev/tinyglobby), removing micromatch/braces                                 | Project discovery with wildcard, brace, and array roots; the real Next page-link rule still rejects internal HTML anchors and accepts external links |
| Lighthouse CI CLI and utilities | [Lighthouse 13.5.0](https://github.com/GoogleChrome/lighthouse/releases/tag/v13.5.0), using the current Puppeteer browser tooling without extract-zip | Real Lighthouse collection, report generation, and score assertions against the local production site                                                |
| Lighthouse CI CLI               | UUID 11.1.1, retaining CommonJS and the `v4` API                                                                                                      | Actual CLI flag-file creation and cleanup                                                                                                            |
| js-yaml 3                       | argparse 2.0.1, eliminating sprintf-js while preserving `safeLoad` in js-yaml                                                                         | CLI parses valid YAML and rejects malformed YAML                                                                                                     |
| Lighthouse CI CLI               | proxy-agent 8.0.2, satisfying the newer Puppeteer browser tool’s peer requirement                                                                     | Real loopback HTTP request through Lighthouse CI’s fetch helper and the proxy agent on Node 24                                                       |
| get-uri                         | basic-ftp 6.2.3                                                                                                                                       | FTP client methods used by get-uri, normal directory parsing, and a bounded malformed-list parser check                                              |

`tests/tooling.test.cjs` guards the consuming APIs. The glob replacement is deliberately limited to Next's use of `globSync` with directory matching; it is not a general replacement for every fast-glob API. Tinyglobby also discovers descendants of literal directory patterns; the tests verify that Next still finds the configured applications and enforces the relevant rule. Recheck this override if Next adds another glob consumer or changes project discovery, and remove overrides when upstream packages adopt safe compatible dependencies.

Both CI audit gates now check **all** dependencies and fail on any reported severity. The performance workflow calls the repository's locked Lighthouse CLI instead of the third-party action's separate dependency tree. Lighthouse and Pa11y use the Playwright-managed Chromium executable; CI installs it explicitly and skips Puppeteer's unused separate browser download. Reports are written to ignored `.lighthouseci/reports/` instead of public storage because report settings can include the protected-preview access header.

The project's Vercel preview toolbar is disabled because its injected loader conflicts with the site's CSP. Browser audits also send Vercel's documented `x-vercel-skip-toolbar` header; this header alone did not suppress the loader in the previously built deployment. The site's security policy and Lighthouse score thresholds remain enforced.

Other explicit limits:

- Per-IP API limits do not provide a global traffic ceiling for page generation or replace hosting-level protection against volumetric attacks. Hosting controls were outside this local audit.
- Redis outages now intentionally make public APIs unavailable (503 with `Retry-After`); static/ISR pages remain available. A distributed botnet can still evade per-IP limits, and the contact honeypot is not a bot-proof challenge.
- Unknown client IPs share a bucket. Vercel uses its trusted `x-real-ip`; self-hosted read middleware uses a shared bucket, while contact uses the socket address. A future reverse-proxy deployment needs an explicit trusted-proxy design before accepting forwarded headers.
- Article body retrieval is bounded, but the published archive is still paginated in full and reading-time calculation can be expensive for a very large collection. Notion editors are trusted to publish manageable content.
- Explicit slugs remain editorial data: keep them unique and path-safe. A nonempty `Published` date means published now, including future dates; this is not scheduled publishing.
- ISR can retain old public content during an upstream outage. Unpublishing is not an immediate revocation mechanism; use a deployment/cache purge for urgent takedowns.
- Inline styles remain permitted because Chakra/Emotion and lab positioning use them. External HTTPS images still contact their hosts from the visitor's browser; browser-loaded CMS images use `no-referrer`. Embeds now open as links, which changes their presentation.
- Public article fixtures cannot establish compatibility with every block in the live Notion databases. Unknown blocks preserve available rich text/nested children, but custom embeds and unsupported specialized content may need an explicit safe renderer.
- No live credential/secret rotation, comprehensive hosting configuration review, SMTP end-to-end delivery, manual screen-reader certification, or exhaustive fuzzing was performed. Release CI results are recorded in the PR.

## Deployment and maintenance

1. Keep `NOTION_API_KEY` and the intended database IDs configured. Grant the integration access only to content intended for this site. Leave `NOTION_PREVIEW_MODE=false` on the live deployment.
2. Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` for production and protected previews that exercise APIs. Verify successful requests, then a 429 with `Retry-After`, against that environment before promotion. The local audit verified failures and mocked success/denial, not the live Redis connection.
3. Keep `CONTACT_EMAIL` (server-only sender/recipient address) and `EMAIL_PASS` (server-only Gmail app password) configured for contact delivery. Provider credentials remain managed secrets; no credential values are stored in this report. The owner-authorized delivery verification is recorded in the October 12 follow-up below.
4. After deploying the removal, delete/revoke the site's unused OpenAI credential if it is dedicated to this retired feature. No other consumer's key should be revoked.
5. Require the updated checks before merging. Keep production dependencies and action pins current; rerun both production and full dependency audits.
6. Recheck CSP in a production build after changing Chakra bootstrap, analytics, or third-party integrations. Do not fix CSP failures by adding broad script wildcards or `unsafe-inline`.

Release status and hosted verification are recorded in the associated pull request. The evidence above describes local audit checks unless explicitly stated otherwise.

## Reviewer follow-up — October 12, 2026

The interactive collection now contains six maintained tools under `/tools`. Nine weaker demonstrations, including the uncited medical interaction and evidence pages, were removed with their data. Retained `/labs` URLs redirect permanently to their replacements; retired URLs return 404 and are excluded from the sitemap.

The regex simulation was replaced after native-engine comparisons exposed incorrect results for backtracking, alternation, counted repeats, character classes, and optional prefixes. The replacement uses the browser's actual JavaScript engine in a disposable worker, bounds input and returned matches/captures, and terminates expensive patterns after one second. The only other dynamic `RegExp` constructor in application code uses a fixed combining-mark pattern in the slug utility; it does not take user patterns. Regression tests cover these matching cases, empty Unicode matches, syntax errors, output bounds, and browser recovery after a catastrophic-backtracking timeout.

Sequencer cells now expose instrument, step number, and pressed state. The route-discovered axe suite covers the retained pages in both themes, plus result/error states, keyboard interaction, and mobile reflow. Theme navigation between native and Chakra pages has a browser regression test. Automated checks remain only one part of accessibility review.

Editorial pages no longer load the interactive Chakra/Motion provider. Vercel Analytics records page views; the larger PostHog client initializes once, only for an explicit tracked event or exception. Passive visits no longer download that client, and blocked initialization/capture is nonfatal. A `no-transform` cache directive prevents intermediary HTML rewriting without granting another script host access through CSP. Cloudflare documents this directive as disabling automatic Web Analytics beacon injection; the public-domain release check must confirm that behavior.

Books, bookmarks, and contact also use native controls and markup. The first book cover loads eagerly without an entrance animation, bookmark filters remain keyboard-accessible on mobile, and form validation retains associated errors, submission state, failure recovery, and confirmation focus. The same-origin manifest explicitly includes credentials so protected previews can fetch it without an authentication redirect or CSP error.

Reviewed local WebP snapshots reduce the nine current book covers from about 336 KB to 168 KB; the first cover drops from 89 KB to 19 KB and no longer needs a separate host connection. Their exact source URLs are recorded in `src/data/bookCovers.ts`. Unfamiliar CMS covers still load directly in the browser, preserving the server-fetch restriction.

The GitHub default branch now requires `Lint`, `Production browser journeys`, `analyze` (CodeQL), and `Lighthouse & Accessibility Audit` from GitHub Actions, plus the `CodeQL` findings check. The status-check ruleset has no bypass actors. Lighthouse uses standard simulated mobile throttling, three runs, and a median-run minimum of 95 in each required category. Preview audits exclude only the intentionally disabled crawlability check; post-merge audits include it on the public domain.

Local and connected-preview verification: all 66 unit tests pass, and 123 browser cases passed (59 accessibility cases and 64 browser journeys). Unit, formatting, strict TypeScript, zero-warning lint, full dependency audit, and dependency-tree checks pass. Hosted performance and production evidence is recorded in the release PR. Thirteen dependency PRs were closed after verifying that their fixes were already superseded in the main-branch lockfile; an obsolete protobufjs override was removed because that package is no longer installed.

The deployment-discovery check falls back to the Vercel API when GitHub's deployment webhook is absent, still requiring the exact project, environment, and commit. Preview audit authentication now exchanges the automation bypass once for a host-scoped cookie without following redirects with the secret. Browser subresources never receive a global bypass header. The duplicate third-party QA workflow was removed in favor of the maintained browser journeys and console checks. Pa11y is limited to local or public deployments. Lighthouse retains its cold-cache reset; authentication cookies are exempt from the pinned Lighthouse version's default storage clear.

CodeQL's missing-origin alert on the dedicated regex worker was reviewed and dismissed as a false positive. Unlike window messaging, this worker receives messages through its creator's private implicit MessagePort; no cross-origin window can address it and its message events do not supply a sender origin. The worker's bounded inputs/results and termination deadline remain tested. The test helper's loose URL comparison was replaced with exact hostname comparison.

After PR #142, all 123 production browser checks passed. Public responses retained the restrictive CSP and contained no Cloudflare beacon injection. One owner-authorized contact message returned a confirmed API success and arrived in the configured inbox with the expected reply address; no additional real messages were sent. Production Lighthouse exposed remaining contact/tools performance scores of 94 despite the passing preview gate. Follow-up work removes eager tool-bundle prefetch, the contact form library, and Emotion's cache from native-page startup. Score thresholds and mobile throttling remain unchanged; the follow-up release PR records the resulting hosted measurements.

The owner replaced the stale team-scoped `VERCEL_TOKEN` on October 12. The next preview audit successfully polled for its deployment, and Vercel automatically published a successful GitHub deployment record for the same commit. The previous 403 and manual deployment-record workaround are resolved. Keep credentials in the CI secret store and rotate them before expiry.

## Navigation and crawling follow-up — October 12, 2026

Books and Bookmarks are linked from About; footer navigation separates site destinations from profiles. The CMS collection pages omit `lastmod` because a fixed date cannot represent additions, edits, and removals. Article dates still come from Notion, and sitemap generation still reports an upstream outage instead of returning a partial list.

Public page URLs redirect permanently to their canonical form without trailing slashes. API, framework, well-known, and PostHog proxy paths keep their existing behavior. Versioned JSON APIs send `X-Robots-Tag: noindex`; social images remain indexable. `robots.txt` continues to allow public crawling and advertise the sitemap. The security contact record is available at `/.well-known/security.txt`, with `/security.txt` redirecting there.

Regression checks cover query preservation, redirect origin safety, service-path exclusions, API indexing headers, sitemap dates, the security contact record, and desktop/mobile paths to both reading collections. Existing browser coverage checks footer reflow, enlarged text, keyboard navigation, and automated accessibility.

## Contact privacy follow-up — October 12, 2026

The current site, downloadable résumé, security contact record, and repository documentation direct visitors to `/contact` instead of publishing the owner's email address. The delivery address is configured only as the server-side `CONTACT_EMAIL` setting; the route does not accept a public-prefixed fallback. Existing SMTP credentials, fixed recipient, rate limiting, and message validation remain in place. Public failure messages retain a retry path without disclosing the address.

Regression checks scan published HTML, embedded page data, browser scripts, tracked text, and résumé link annotations for exposure. API tests use a fake SMTP boundary to check private configuration, delivery acceptance, and error responses. Historical Git commits, downloaded copies, and addresses already collected elsewhere are outside the removal performed here.

## MCP endpoint — December 24, 2026

`/api/mcp` exposes a read-only Model Context Protocol server so MCP clients can read the projects, résumé, guides, and published writing. It adds a public JSON-RPC surface, so its boundaries are recorded here.

- **No new data.** Tools read the modules that render the site and the existing published-only Notion service. An article resolves through the published list before its body is requested; the list is filtered for a publication date a second time in `src/lib/mcp/writing.ts`. Results carry site URLs only: no Notion page IDs, workspace URLs, cover URLs, or signed file URLs. Image blocks become their captions.
- **No authority.** There is no authentication because there is nothing to authorize: no tool writes, sends mail, calls a model, or fetches a caller-supplied URL. The endpoint reads no cookies and sets none. It answers any CORS origin for that reason, without `Access-Control-Allow-Credentials`.
- **Bounded input.** Request bodies over 64 KiB receive `413` before parsing. Tool arguments are validated by Zod schemas with length limits and a slug pattern; a call with more than 32 argument elements is refused. Article bodies are cut at 80,000 characters.
- **Stateless.** Each request gets a fresh server instance. There are no sessions, and `subscriptions/listen` is refused so a function is never held open.
- **Rate limited, fail closed.** The proxy applies a separate `hultman:mcp` bucket of 240 requests per minute per address. Missing or failing Redis returns `503`, as for the other APIs. The limit was 60 until a browser-based audit of about 23 requests tripped it on the second run; the other buckets are unchanged. A `429` or `503` carries the same CORS headers as a success and exposes `Retry-After` and the `X-RateLimit-*` headers, so a browser client sees the refusal instead of a CORS failure. CORS preflights (`OPTIONS`) are answered without being counted: they do no work and reach no tool. No request header can skip the limit.
- **Outages stay visible.** A Notion failure is returned as a tool error. Fixtures are never substituted, and upstream error text is logged, not returned.
- **Caching.** Published articles are cached in function memory for five minutes. An article unpublished in Notion can remain readable here for that long, which is shorter than the hourly ISR of its page.

Article and guide text reaches the calling model as content. It is the owner's own published writing, but clients should treat it, like any tool result, as data.

`tests/mcp.test.cjs` covers both protocol eras with the SDK's client: discovery, every tool, invalid input, unknown tools and methods, malformed and oversized bodies, the draft and foreign-page cases, outage behavior, the HTTP adapter, the rate-limit bucket, the CORS headers on refused requests, and the uncounted preflight. The production endpoint was not exercised against live Notion or Redis before merge.
