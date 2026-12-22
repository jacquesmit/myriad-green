# MYRIAD GREEN — MAIN WEBSITE ENGINEERING RULES (2026)

**Repository:** `jacquesmit/myriad-green`  
**Applies to:** The normal Myriad Green service website at `https://myriadgreen.co.za/`, including its WordPress/Rey Child/Elementor frontend, service and location pages, contact and booking journeys, performance, local SEO and conversion components.  
**Audience:** ChatGPT, WPVibe, GitHub/Codex agents and developers.  
**Status:** Mandatory instructions for future site-building work; this document does **not** authorize a live change.  
**Last established:** 2026-11-16.

## 1. Ambition and north star

Build an exceptionally polished, fast, accessible, credible, maintainable and conversion-focused service-business website: aspire to the UX/frontend quality of the world's three best digital experiences without claiming an objectively verified top-three ranking.

The purpose is **qualified local enquiries, trust, bookings and long-term organic assets**, not visual novelty for its own sake. Keep the existing website and its working functionality. Improve and reuse before rebuilding.

## 2. Mandatory technology policy — modern first, historical knowledge always available

**Use the newest suitable, stable web technologies available up to and through 2026** when developing new features:
- **Modern HTML:** the HTML Living Standard, semantic elements, accessible native controls and valid responsive markup.
- **Modern CSS:** up-to-date CSS features supported by target browsers, with progressive enhancement and compatibility fallbacks.
- **Modern JavaScript:** supported ECMAScript, native browser APIs, modules and careful asynchronous/state management.
- **Libraries, frameworks and packages:** evaluate trusted, maintained tools where they materially improve outcomes. Do not add them reflexively; native browser features often outperform extra dependencies.
- **Historical HTML/CSS/JS:** use any proven patterns, techniques, compatibility tricks and insights from earlier generations of web development when they are better suited to an existing WordPress integration, a fallback or a specific browser constraint.

**Never treat “newest” as permission to use an unstable feature without a fallback. Never treat “legacy” as a reason to discard working, tested code.**

### 2.1 Mandatory research, not guessing

If ChatGPT, WPVibe or another agent is unsure how a feature, CSS property, API, WordPress/Elementor hook, library or dependency works, it must **research it on the internet** before prescribing or implementing it **when browsing is available**. Prefer current authoritative documentation:
- [MDN Web Docs](https://developer.mozilla.org/)
- [web.dev / Baseline](https://web.dev/baseline)
- [WHATWG HTML Living Standard](https://html.spec.whatwg.org/)
- [W3C](https://www.w3.org/) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Can I Use](https://caniuse.com/)
- [WordPress developer documentation](https://developer.wordpress.org/)
- [Elementor developer documentation](https://developers.elementor.com/)
- Official upstream JavaScript library/framework/package documentation and changelogs
- [Google Search Central](https://developers.google.com/search/docs) and [web.dev performance](https://web.dev/learn/performance)

Check the **release/version, browser support, compatibility with the installed WordPress/theme/builder versions, security posture, maintenance status and appropriate fallbacks**. Cite the URLs and research date in engineering notes. Do not invent browser support, measured performance, installed versions or successful tests. If online research is unavailable, record **TO_CONFIRM** and avoid risky deployment.

## 3. Frontend architecture: polished, consistent and reusable

Adopt a shared visual system across service pages while preserving Myriad Green's current identity:
- Full-width, responsive layouts with no unwanted horizontal scroll.
- Embossed white cards, restrained borders/shadows, green service headings and CTAs, blue technical details, orange pricing accents as appropriate.
- Shared design tokens for spacing, typography, color, radii, elevation and interaction states.
- Reusable, documented components for hero sections, service benefits, evidence/testimonials, before/after proof, FAQs, location coverage, quotation prompts and contact actions.
- Optimize for clarity, hierarchy, readability, trust, reduced friction and a premium visual finish.
- User journeys must work from mobile through desktop, including tablet and narrow landscape screens.
- No unnecessary visual redesign or switching of the live theme merely to adopt a new technique.
- Do not allow Elementor section CSS or global selectors to break unrelated pages.

**Avoid fragile `100vw` plus negative-margin layout hacks**, giant unscoped CSS overrides, repeated `!important`, duplicated styling engines and interactions that work only on hover.

## 4. Modern HTML requirements

- Use semantic landmarks: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer` when appropriate.
- Use real `a` links for navigation, real `button` elements for actions and correctly labelled forms with useful `autocomplete` and validation.
- Maintain proper heading hierarchy and meaningful accessible names, links, alt text, language and focus handling.
- Use native `details`/`summary` for accessible FAQ disclosure where suitable and `dialog` only with correct focus behavior.
- Use `picture`, `srcset`, `sizes`, image dimensions and modern formats when warranted by verified browser support.
- Add only validated, accurate structured data; never fabricate reviews, credentials, availability, price, service areas or rankings.
- Don't assume visually correct HTML is semantically or keyboard-accessible.

## 5. Modern CSS requirements

Evaluate appropriate stable techniques, including:
- CSS Grid, Flexbox and subgrid where supported.
- Container queries, responsive `clamp()` typography, aspect ratios, logical properties, custom properties, cascade layers and native CSS nesting.
- `:focus-visible`, `:is()`, `:where()`, `:has()` and `@supports` with tested fallbacks.
- Modern viewport sizing, system typography, intrinsic sizing, sensible line lengths and image fit.
- Modern color facilities such as OKLCH or `color-mix()` only when consistent with brand/accessibility and supported by target browsers.
- Carefully chosen modern enhancement candidates such as `@scope`, anchor positioning, View Transitions and scroll-driven animations **only after compatibility verification and accessible fallbacks**.
- Respect `prefers-reduced-motion`, adequate contrast, visible keyboard focus and sensible touch targets.
- Retain older CSS media queries and well-tested techniques when useful for backward compatibility.

Motion must support comprehension, not compete with enquiries or make the site slower.

### 5.1 Site-wide modern CSS upgrade standard (10 December 2026)

This is the standard for upgrading the existing Myriad Green website, not a redesign or release instruction. It covers the homepage, service and location templates, shared navigation, forms and booking, journal pages, and WooCommerce. Preserve Rey Child, Elementor and WooCommerce integrations and the approved look unless a separate design change is approved.

- **Keep behaviour native where it simplifies the component.** Prefer semantic controls and CSS for layout, responsive sizing, motion and presentation. Keep JavaScript for real state, data, validation, accessibility interactions not covered by native controls, booking and commerce. Do not convert working business logic into CSS.
- **Use current platform features where there is a concrete benefit.** Reuse shared custom properties and container queries for reusable blocks, including spacing and card layout. Evaluate native scrolling and CSS scroll snap for simple rails; add newer CSS carousel controls only behind feature detection with accessible controls where unsupported. Evaluate native discovery and disclosure HTML, and `@starting-style` for optional entry transitions; do not redesign a working form to add motion.
- **Make newer effects optional.** `random()` can vary decorative particles without script-generated values (MDN marks it Baseline newly available in November 2026). It is not a confetti primitive. No effect may block content, clicks or checkout, and decorative motion must be removed for reduced-motion users. Prefer `transform` and `opacity` for simple animation and measure rather than assuming CSS is faster.
- **Improve in small batches.** Capture source, screenshots, current behaviour and a rollback. Pilot a shop image rail and one existing service-page component. Confirm visual and functional parity, then share the pattern with other templates rather than pasting page-specific overrides.
- **Release gate:** test keyboard, touch, focus, reduced motion, narrow screens, current iOS Safari and Android Chrome; test forms/booking and WooCommerce product ID, variants, price, cart and checkout on the relevant routes without placing an order. Compare before/after JavaScript work, overflow and layout shifts. Only roll out approved, verified changes; do not deploy during an unresolved site outage.

References checked 10 December 2026: [web.dev Baseline](https://web.dev/baseline), [MDN CSS carousels](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Overflow/Carousels), [CSS random()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/random), [starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40starting-style), and [animation performance](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/CSS_JavaScript_animation_performance).

## 6. JavaScript, libraries and APIs

- Prefer small, modern ES modules, native DOM APIs, event delegation, `fetch`, `async/await`, promises, `AbortController`, observers and carefully bounded state.
- **JavaScript libraries** provide reusable functionality; **frameworks** structure apps; **packages** are versioned dependencies; **bundlers/build tools** compile/optimize assets; **browser APIs** are built into browsers; **WordPress plugins** extend WP. Pick the correct abstraction for the job.
- Evaluate a maintained library only if its accessibility, performance, security, support, license and maintenance justify its payload. Examples may include a small tested carousel/lightbox, animation utility or interactive-form library; **no automatic framework mandate**.
- Prefer WordPress dependency-aware enqueue mechanisms, version pinning, tested upgrades and component-level loading to duplicate CDN scripts or several competing front-end frameworks.
- Integrate with existing Elementor/Rey/WordPress behavior rather than fighting it; existing jQuery or historical DOM patterns may remain where needed.
- Avoid duplicate event listeners, DOM mutation races, unsafe HTML injection, `eval`, hardcoded credentials, excessive third-party scripts and client-side trust in prices or private data.
- Make interactive elements useful without JavaScript wherever practical; progressively enhance, do not obstruct.

## 7. WordPress / Elementor governance

Existing site stack (read-only inspection on 2026-11-16): WordPress, **Rey Child**, Elementor, Amelia, Fluent Forms, LiteSpeed Cache, Rank Math and other installed plugins. Installed versions and specific capability/compatibility must be checked live before any proposed change.

1. Identify which page/template/plugin actually owns the component before editing it.
2. Read the current Elementor data, custom CSS/JS, theme CSS and relevant code; use the supported builder-specific save path.
3. Reuse existing, working elements; avoid rebuilding them in separate widgets or conflicting plugin layers.
4. Back up the actual source and document rollback before any authorized write.
5. Use version-controlled reusable assets and document where WordPress database/Elementor settings are not captured by Git.
6. Do not assume publishing Git code deploys WordPress changes.
7. **Never change the live website without explicit task authorization.** This file is documentation only.

Keep the normal website code separate from `jacquesmit/myriad-green-ecommerce` and the MAGOS runtime; document approved integration interfaces.

## 8. Conversion architecture and content

Myriad Green's normal site serves irrigation, backup-water systems, drains and leak-detection customers across Gauteng. **Keep WhatsApp as primary contact action, phone second and the authorized booking/form journey third**, unless the owner changes this strategy.

- Service offer, service area, urgency and next action should be immediately obvious.
- Support mobile click-to-chat and click-to-call; link/track source and page context without exposing internal supplier details.
- Keep **emergency paid-upfront** and **quote-first** service paths appropriately distinct; do not invent booking, payment or appointment confirmations.
- Use legitimate job proof, locally relevant content, accurate service descriptions, transparent policies and trustworthy review presentation.
- Build reusable, differentiated location/service pages; avoid doorway/thin duplicated content and unsupported superlatives.
- Maintain functional booking/WhatsApp/form handoffs and attribution without adding unnecessary fields or unsupported claims.
- Customer-facing copy must be clear, useful and natural—not technical notes, placeholders or internal prompts.

## 9. SEO, accessibility, performance and security gates

- Technical SEO: canonical URLs, indexation, mobile usability, descriptive metadata, proper heading structure, internal linking, structured data and accurate service-area targeting. A Lighthouse SEO 100 does **not** prove ranking or complete SEO.
- Accessibility: **aim for WCAG 2.2 AA**, keyboard paths, headings, form labels, focus management, target sizes, color contrast and reduced motion; test real interaction, not only automated scores.
- Performance: measure Core Web Vitals using field data where available; target **LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1** at the 75th percentile. Lab scores are diagnostic and vary across runs.
- Optimize critical rendering, fonts, images, CSS/JS loading, caching and third-party scripts, preserving functional behavior. Avoid replacing dozens of kilobytes with megabytes of dependencies.
- Security: HTTPS and no mixed content, safe dependencies, WordPress escaping/sanitization, least privilege, spam protection and no secrets in source control.

### Baseline: 2026-11-16 read-only mobile Lighthouse audit (homepage)

**Observed lab results:** Performance **55/100**, Accessibility **91/100**, Best Practices **73/100**, Lighthouse SEO **100/100**. LCP **9.3s**, FCP **8.2s**, CLS **0.012**, TBT **30ms**. Approximate audit opportunities: **2,218 KiB unused JS**, **381 KiB unused CSS**, **4,047 KiB total transferred**. The audit reported **54 insecure requests**, console errors, missing source maps and accessibility issues including contrast, unnamed links, missing main landmark and label/name mismatch. **These are audit findings, not confirmed root causes or proof that changes were made.** No sufficient CrUX field data was available in that audit.

**Priority:** (1) Investigate/resolve reported insecure requests and console errors safely; (2) profile and trim unused JS/CSS and above-the-fold loading; (3) correct accessibility issues; (4) verify user journeys and repeat comparable mobile tests. Do not assume any score increase before a measured retest.

## 10. Testing, release and evidence discipline

For every requested build:
1. **INSPECT** current live UX, DOM/source, owning templates, dependencies, analytics and prior Git history.
2. **DEFINE** scope, expected customer outcome, risks and non-negotiable existing behavior.
3. **RESEARCH** unfamiliar HTML/CSS/JS, browser support, WordPress hooks and modern alternatives.
4. **DESIGN** the smallest coherent improvement using reusable components.
5. **VERSION** changes in the right repo, preserve a known-good WordPress/Elementor rollback and keep secrets/private client data out of Git.
6. **TEST** responsive layouts, actual browser interaction, keyboard, accessibility, SEO metadata, WhatsApp/phone/forms/Amelia, image continuity, speed and no console errors.
7. **REVIEW & AUTHORIZE** before modifying production.
8. **DEPLOY** only on explicit approval; do not infer authorization from a discussion or an audit.
9. **VERIFY** the live result and compare to baseline; record URL, date, Git SHA, Elementor IDs, test outputs, exceptions and rollback.
10. **REPORT** separate `IMPLEMENTED`, `DOCUMENTED`, `DEPLOYED`, `VALIDATED`, `PENDING`, `UNKNOWN`, `TO_CONFIRM`, `BLOCKED`. Use `PASS`/`PARTIAL`/`FAIL` only where evidence warrants them.

Do not mark a page done because a draft or code snippet exists. Do not conceal regressions or call an untested feature production-ready.

## 11. Highest-leverage build principle

Optimize the **existing highest-traffic and highest-intent service journeys first**, then package the validated visual/technical patterns into reusable components for future pages. Prefer durable assets—service-page systems, review/job proof, attribution, clean internal links, contact flows, source-controlled components and SOPs—to recurring cosmetic rework.

## 12. Scope guardrail for this document

The owner requested **only this GitHub Markdown rule**. Creating or updating this document must **not** alter WordPress, Elementor, CSS/JS/HTML in production, plugins, themes, settings, prices, content, forms, automations or deployments. Other changes require a separate authorized task.


## Approved animation resource — useAnimations (2026)

**Resource:** https://useanimations.com/ . **Status:** Approved for evaluation and selective future use; not installed or validated on production by this documentation update.

- Consider useAnimations animated icons for meaningful user feedback, not automatic decoration. Review individual asset licensing, package versions, compatibility, security, payload size, and the actual integration method before shipping.
- Potential service-site uses: mobile navigation, WhatsApp/contact CTA feedback, FAQ disclosure, form submission state and Amelia booking progress. Preserve existing click-to-chat/call and booking behavior.
- Prefer lightweight, locally controlled SVG/Lottie assets and interaction-triggered playback where suitable. Use a WordPress-compatible loading strategy; **do not install React or another full framework just for animated icons**.
- All essential controls must remain usable without animation and with JavaScript disabled wherever practical. Honor `prefers-reduced-motion`, keyboard/focus interactions, accessible names and touch behavior.
- Avoid continuous animation, layout shifts, blocking input, duplicated animation runtimes or unnecessary global bundles. Scope animations to the owning component and load only needed assets.
- Acceptance gate: verify mobile/tablet/desktop behavior, accessibility and reduced-motion fallback, browser compatibility, network/JS payload, and regression-free conversions. Document actual measurements and evidence, not assumed benefits.
- This entry is **rules/documentation only**; it does not authorize WordPress/Elementor edits, deployment, plugin installation, or changes to live code. Maintain the existing release/approval gates.


## Mandatory cross-system search and AI discovery standard (owner-approved 26 November 2026)
Read [SEARCH-AI-DISCOVERY-STANDARD.md](SEARCH-AI-DISCOVERY-STANDARD.md) before creating or materially changing any website page, ecommerce experience, journal article, generated public content or public tool. Apply SEO, AEO, GEO, AIO, AISO, LLMO, local/semantic/entity SEO, E-E-A-T, SXO, CRO, multimodal and agent-friendly controls proportionately; record relevant acceptance evidence. This extends existing rules; it does not authorize deployment or claim existing compliance.

## Genesis 1 — Mandatory proactive tool orchestration (owner directive, 12 December 2026)

Applies across all Myriad Green/MAGOS projects, agents, and sessions, not only the current conversation. The owner defines the business outcome; agents are responsible for selecting and proactively using the best relevant, available and authorized tools without requiring the owner to name each tool. At task intake inspect applicable project instructions, discover relevant capabilities and verify access as needed. Use Codex or available software-engineering tools for code development, debugging, tests and review; GitHub for source, version control and release evidence; WPVibe for authorized WordPress inspection and implementation; and appropriate browser, research, diagnostic, data and automation tools where they materially improve the result. Coordinate tools rather than treating them as mutually exclusive. Prefer existing systems and authoritative data; avoid redundant calls and unnecessary integrations. If a capability is unavailable, disclose the limitation, use a suitable authorized alternative and record what remains unverified. Never claim a tool was used, a test passed or a deployment succeeded without evidence. Preserve existing project boundaries, privacy, permissions, approval gates, source-of-truth ownership, backups and rollback requirements. This rule is not blanket authorization for production writes, deployments, new connections, or resuming paused automations. Record material tool use, validation, blockers and next action in the applicable project evidence. Read and apply this standing rule in every relevant future session.

## Mandatory session startup and closeout procedure (12 December 2026)
At the start of every relevant session, before making changes: (1) identify the business outcome, owning repository and applicable instructions; (2) reconcile current handoff, prior completed work, open blockers, latest Git ref and applicable live state, without repeating unchanged acceptance tests unnecessarily; (3) discover relevant authorized tools and check actual access, including Codex execution/environment when relevant, GitHub, WPVibe for WordPress, and appropriate diagnostics, research, data and automation capabilities; (4) perform independent read-only checks in parallel where supported and safe; (5) classify access and readiness as PASS, PARTIAL, BLOCKED, UNKNOWN or N/A with evidence, and choose the highest-leverage safe next action; (6) use the available tools proactively, preserve approval gates, project boundaries, backups and rollback. Do not substitute GitHub access for verified Codex execution. If Codex is unavailable, continue authorized independent work and explicitly report the missing capability. At closeout, verify changes and tests, record relevant Git SHA/live identifiers, drift, pending tasks and blockers in the existing project handoff; distinguish documentation, implementation, deployment and validation. A fresh-session startup test must independently demonstrate the applicable checks without an owner reminder before automatic startup is marked PASS. This is a mandatory agent procedure, not proof of an installed automatic launcher or authorization to deploy, add paid services, or resume paused automation.


## Mandatory cross-site search/discovery acceptance matrix — 13 December 2026
Read and apply the [canonical cross-site acceptance matrix](https://github.com/jacquesmit/myriad-green/blob/main/SEARCH-AI-DISCOVERY-STANDARD.md#mandatory-cross-site-acceptance-matrix--13-december-2026) for every relevant new or materially revised template/page and legacy remediation. All applicable technical SEO, canonical, title, description, AEO, GEO, AIO/AISO/LLMO, semantic/entity SEO, E-E-A-T, multimodal SEO, SXO/CRO, Product/Offer, Brand, BreadcrumbList and Merchant Center readiness gates are mandatory; N/A requires justification. Record evidence, status, date, page ID/URL and revision. The owner has deferred indexing of the developing product catalogue/templates; preserve existing indexing settings pending explicit release approval, and never index private previews. No live edits or feed submissions are authorized by this documentation. Existing public service pages retain their intended index policy.


## Mandatory freeware-first visual design — 17 December 2026
For every material UI/UX or visual asset task across MAGOS, the Myriad Green website and ecommerce, read and enforce the [canonical freeware-first visual design rule](https://github.com/jacquesmit/myriad-green/blob/main/docs/design/DESIGN_REFERENCE_LIBRARY.md#mandatory-freeware-first-visual-design-rule--owner-directive-17-december-2026). This extends Genesis 1: proactively evaluate the entire relevant design-reference library and actually use suitable free/open-source resources, including authorized Adobe and Canva free capabilities, without an owner reminder. Record adoption or justified exclusions, licence and compatibility, before/after browser evidence and functional regression checks. No paid purchase, forced framework migration or live deployment authorized. Visual acceptance cannot PASS without the canonical rule's evidence.

## Mandatory native CSS first — 19 December 2026
At startup for every relevant frontend task, read and apply the [canonical native CSS first rule](https://github.com/jacquesmit/myriad-green/blob/main/docs/design/DESIGN_REFERENCE_LIBRARY.md#mandatory-native-css-first--owner-directive-19-december-2026) and the existing freeware-first visual design standard. Evaluate `:has()`, `@container`, native nesting, scroll-driven animations and View Transitions; adopt suitable native features or record justified exclusions. Verify target browser and existing stack/pipeline support, progressive fallbacks, reduced motion, accessibility, performance and functional parity before acceptance. Prefer native CSS to unnecessary JavaScript dependencies, not to required functionality. No forced migration, live change or deployment authorized. Document evidence before marking visual acceptance PASS.

## Shared frontend QA tools — 19 December 2026
Use the [shared executable QA procedure](magos/qa/README.md) where applicable for startup, lint, browser/accessibility/visual/performance evidence and closeout. Preserve existing project and production gates; reference actual evidence and report incomplete coverage, not a blanket PASS.

## Required external startup and merge checks — 19 December 2026
For relevant engineering tasks, run `node magos/scripts/session-preflight.js --external` from the authorized checkout at startup, and complete the connector, browser, authenticated runtime and handoff checks required by [shared QA procedures](magos/qa/README.md). Network reachability is not visual acceptance or deployed identity; reconcile any stale tracking SHA and preserve dirty work. CI must show **MAGOS required checks** success on affected PRs before merge; the scoped job is emitted on every PR, with the three core MAGOS suites run only for MAGOS scope. Retain specialized applicable workflow checks separately. Branch protection is not enforced merely because the workflow exists; verify administrator configuration and blocked-merge behavior before claiming mandatory GitHub enforcement. No automatic live changes or deployment authorized.

## Sitemap ownership and branch protection — 19 December 2026
Live `robots.txt`, `sitemap_index.xml` and `sitemap.xml` were independently read via the PC on 19 December 2026, all HTTP 200. The live WordPress robots file references the Rank Math sitemap index, and the XML identifies Rank Math as generator. Do not replace, submit, change indexing policy or deploy historical static Git sitemap/robots files. The tracked historical files contain localhost URLs and archive paths. The Git workflow now generates a non-publishable isolated diagnostic artifact on PRs, applicable main pushes and manual dispatch, without writes to main or production; existing tracked outputs remain untouched. Require **Static sitemap preview checks** together with **MAGOS required checks** only after both checks are validated. Preserve specialized applicable CI and verify other direct-main writers. This does not authorize WordPress indexing or deployment changes.

## Protected main — active 19 December 2026
GitHub main protection is active; verified through the owner-authenticated GitHub CLI and independent GitHub branch readback at main SHA 38df4f1. Both **MAGOS required checks** and **Static sitemap preview checks** must succeed from GitHub Actions (app ID 15368), branch must be up to date, PR required, administrator enforcement enabled, zero mandatory approvals for solo-owner workflow, no force pushes or deletion. Use separate branches/PRs in all chats and never bypass or disable protection to make a merge pass. Specialized applicable CI still requires review. Negative control [PR #144](https://github.com/jacquesmit/myriad-green/pull/144) failed the static check deliberately, GitHub returned mergeable_state=blocked, then closed unmerged. Verify successful ordinary merges separately. No production deployment is implied.

## Mandatory native JavaScript compatibility — 20 December 2026
At every relevant engineering startup, read the canonical [native JavaScript adoption and compatibility standard](magos/docs/MAGOS-JAVASCRIPT-STANDARD.md). Run the existing preflight, inspect actual feature availability and target compatibility; use suitable native APIs only when justified, with tested compatible paths and preserved authority/release gates. Record adoption or exclusions. No forced migration or production deployment.
