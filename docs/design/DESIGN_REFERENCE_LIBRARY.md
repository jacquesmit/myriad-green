# MYRIAD GREEN — DESIGN REFERENCE LIBRARY & PROJECT HANDOVER
Version: 2026-11-24 | Status: evolving reference / implementation guidance
Scope: Myriad Green public website, WooCommerce ecommerce, and MAGOS frontend.
Source: Design upgrade site project conversations visible in the 2026-11-24 handover. This is a thematic handover, not a verbatim export of every chat.

## Intent
Maintain one append-only-in-spirit, version-controlled reference catalogue of design inspiration and reusable patterns. New sources may be added at any time. Research and evaluate sources before adopting; do not reproduce copyrighted site designs or unlicensed assets.

## Sources discussed
| Reference | Intended use | Verification |
| --- | --- | --- |
| Navbar Gallery | Navigation, mega-menus, mobile menus, sticky headers, active states | Exact domain and examples TO_CONFIRM |
| Footer Design | Modern multi-column footers, contact CTAs, service-area links, mobile stacking | Exact domain TO_CONFIRM |
| CTA Gallery | Conversion sections, quote/contact/cart CTAs, visual hierarchy | Exact domain TO_CONFIRM |
| Scrolltide (user corrected 'Scrolltite') | Scroll-based interaction and animation inspiration | Exact URL and features TO_CONFIRM |
| Refero (user said 'REFERO STYLES' after 'Revelo') | Contemporary UI patterns, page sections, visual styling | Exact URL TO_CONFIRM |
| 3D icon resources | Product/service iconography, depth and lighting consistency | Specific libraries and licenses TO_CONFIRM |
| Superhero | Bold, high-impact visual direction; use selectively without hurting clarity | Specific reference and interpretation TO_CONFIRM |

Do not guess website domains. Record verified URLs, screenshots, source pages, attribution/licensing, and usage notes when reviewed.

## Handover: project decisions
- This project is a research and design-pattern source, not authorization to replace the current site theme or rewrite the entire UI.
- Visual standard: professional, modern, high-quality, responsive; avoid generic dull template appearance.
- Maintain Myriad Green identity: green action/brand cues, blue technical cues, orange pricing cues, restrained embossed white cards and subtle borders.
- Responsive full-width layouts across widescreen, desktop, tablet and phone; avoid 100vw/negative-margin hacks.
- Navigation: brands lead to dedicated brand collections; departments lead to category collections across brands; product pages own variation, quantity, price, cart and checkout.
- Distinguish manufacturer/brand from supplier; do not expose supplier pricing or internal sourcing to shoppers.
- Keep real selling prices for approved saleable products; never fabricate stock, prices, specifications or operational readiness.
- Improve conversion via WhatsApp, phone, booking and ecommerce purchase flows according to page intent.
- Design must support SEO, accessibility, performance, semantic markup and keyboard/touch interactions.
- Preserve existing working UX, CSS, JavaScript, Elementor templates, WooCommerce data and MAGOS integration; inspect before changing.
- For ecommerce, preserve product-specific imagery, transparent backgrounds where appropriate, variation accuracy, native category/brand filters, add-to-cart and checkout.
- No unrequested live deployment, cache purge, or shop-data mutation is authorized by this document.

## Upgrade path: modern CSS on the existing site (10 December 2026)

Follow the [site-wide engineering standard](../../AGENTS.md#51-site-wide-modern-css-upgrade-standard-10-december-2026). Keep the current theme, approved design and working actions. Start with the existing gallery on one shop route and with one service-page card or FAQ component. Baseline phone and desktop visuals and the enquiry/cart paths before changing them. Then use shared tokens, container queries, semantic disclosure and native scrolling where they remove duplicated styling or JavaScript. Reuse what passes across home, services, locations, journal, and ecommerce. Newer carousel buttons, entry transitions and decorative randomness are progressive enhancements; they are not deployment or acceptance gates for basic functionality.

**Status:** Documentation only. No code, deployment, live checkout or browser acceptance is claimed.


## Reference-to-page scan (10 December 2026)

This is a first-pass review of public page markup/indexed copies and the shop source, not a rendered mobile audit, verified recovery from the hosting outage, or a production release. Look at the actual reference example before building; record what was adopted, how it was adapted, and before/after proof on the target route in each UI PR.

| Priority and target | Reference and pattern | Smallest safe implementation |
| --- | --- | --- |
| 1 — [Irrigation Systems](https://myriadgreen.co.za/irrigation-systems/) | [Baukit via Navbar Gallery](https://www.navbar.gallery/navbar/baukit): related choices with short, descriptive labels | Make the existing installation and repairs choices easier to scan with two responsive cards. Keep the actual destinations and surrounding call/booking links. [Isolated preview](https://github.com/jacquesmit/myriad-green/pull/134); staging not validated. |
| 2 — Shared footer, first checked on [home](https://myriadgreen.co.za/) and [Irrigation Equipment](https://myriadgreen.co.za/shop-irrigation-equipment/) | [Footer Design grid collection](https://www.footer.design/styles/grid): distinct columns, stacked on narrow screens | Keep existing service, specialist support, help and booking links. On narrow screens, move the existing contact actions first visually and in DOM, then stack the other groups using scoped Grid; retain crawlable links, link destinations and tab order. Shared template means stage on both page types before rollout. |
| 3 — [Irrigation Equipment](https://myriadgreen.co.za/shop-irrigation-equipment/) department links and featured product | [Refero Styles commerce examples](https://styles.refero.design/design-styles/ecommerce-websites): product content, category/filter hierarchy and primary CTA | Existing category and brand links should read as different groups. Improve visual hierarchy and spacing first; no changes to URLs, filtering or catalogue logic. Separately prototype native scroll snapping for the existing featured gallery; keep image zoom, product state, pricing and cart JS. |
| 4 — Shared mobile menu, after simpler sections | [Navbar Gallery mobile examples](https://www.navbar.gallery/mobile-navigation): grouped mobile navigation | Preserve the Rey menu, all existing destination links and the booking/urgent-help actions. Start with spacing, wrap and focus treatment. Test click/touch/keyboard, dismissal, scroll and focus return before changing the structure or any interaction logic. |
| 5 — Homepage or shop decoration only | [Scrolltide](https://www.scrolltide.co/): scroll-driven ideas, not a dependency | Optional: a restrained reveal on a noncritical image, only if it improves the existing visual hierarchy. Use a native CSS enhancement with content visible by default and reduced-motion support. Do not add a third-party animation stack or effects to enquiry, booking or checkout. |

CTA Gallery, Superhero and 3D icon sources are still unconfirmed. Do not invent domains or add assets for the sake of using every reference. For now improve existing service CTAs through hierarchy and labels; keep the approved hero and product photos. A richer 3D or hero treatment needs a concrete benefit, named source, rights and mobile performance evidence.

Do not modify Amelia booking, enquiry submission, WooCommerce checkout, prices, stock, SEO URLs or schema during this visual pass. Record a known-good staging baseline, verify phone and desktop interaction before rollout, and keep the previous template/style available for rollback. The main shop could not be scoped from a fresh browser acceptance run in this review; treat indexed results and repo source as leads, not production confirmation.

## Adoption process
1. ADD: record source title, verified URL, date, screenshot/example and category.
2. ANALYZE: extract pattern, interaction behaviour, mobile adaptation, accessibility and implementation complexity.
3. MAP: identify exact Myriad Green page/section/component and conversion purpose.
4. BUILD: implement using existing architecture and modern CSS/JS/HTML, using third-party libraries only where justified.
5. TEST: desktop/tablet/mobile, keyboard/touch, performance, product data and conversion flows.
6. RECORD: evidence, commit, affected pages, rollback and status: DISCUSSED / DOCUMENTED / IMPLEMENTED / VALIDATED / PRODUCTION.
Only mark VALIDATED after tests; only mark PRODUCTION after deployment checks.

## Priority application areas
1. Main shop hero-to-department spacing and visual coherence.
2. Brand and department navigation with accurate destinations.
3. Tank/product variation galleries, capacity and colour accuracy.
4. Product cards, CTAs, mobile spacing, pricing and checkout clarity.
5. Website header/navbar, footer, service-page CTAs and internal navigation.
6. MAGOS dashboard usability, hierarchy, responsive task/exception views.

## Future entries
Use this template:
### [Source name] — [date added]
- URL: TO_CONFIRM
- Category:
- Example/visual:
- Pattern to reuse:
- Myriad Green target:
- Implementation notes:
- License/attribution:
- Status: DOCUMENTED
- Validation evidence:
- Related commit/PR:

## Governance
This library is advisory, not proof of implementation. Existing verified requirements and production behaviour take precedence. Maintain change history in Git. MAGOS should reference the canonical file via repository link or synchronized documentation; do not claim a MAGOS runtime import without verification.

## Verified design sources — 2026-11-24
- **Navbar Gallery** — https://www.navbar.gallery/ — curated navigation gallery; inspect mega menus, dropdowns, search, mobile, and category navigation. Candidate: shop department and manufacturer navigation. Source checked 2026-11-24.
- **Footer Design** — https://www.footer.design/ — curated footer gallery with grid, cards, typographic and animated examples. Candidate: service/contact footer. Source checked 2026-11-24.
- **Scrolltide** — https://www.scrolltide.co/ — scroll-driven templates, components, sections and tutorials. Candidate: isolated, lightweight hero/section interactions; avoid copying Next.js/React/GSAP dependencies directly into Elementor without compatibility and performance assessment. Source checked 2026-11-24.
- **Refero** — https://refero.design/ — real product pages, catalogue pages, filters, shopping flows and dashboards. Candidate: ecommerce product browsing and MAGOS dashboard information hierarchy. Source checked 2026-11-24.
- **CTA Gallery** — exact intended website still TO_CONFIRM; do not invent URL.
- **3D icons** — specific website(s) still TO_CONFIRM; license and performance checks mandatory.
- **Superhero** — intended website/reference still TO_CONFIRM.

### Safe adoption gate (mandatory)
1. Identify existing WordPress/Elementor template, WooCommerce hooks, CSS/JS and MAGOS dependencies; capture baseline screenshots and functional tests.
2. Select a specific pattern from a verified reference, record its URL and intended improvement. Treat it as inspiration, not a copy/paste mandate.
3. Prototype in isolated scoped CSS/JS or staging/feature branch; avoid global selectors and framework conflicts. Respect reduced motion, keyboard accessibility and mobile performance.
4. Test navigation, product variation images and pricing, cart, checkout, forms, WhatsApp, SEO metadata, responsive breakpoints and loading behaviour as applicable.
5. Deploy only with approval and rollback. Record commit, screenshots, test results and production evidence. Do not mark COMPLETE without verification.
6. Never install a new animation framework or rewrite a functioning section solely to imitate a reference.

### Source-of-truth rule
Main website repo is the proposed canonical library; ecommerce may mirror it, with a dated sync note. MAGOS integration remains PENDING until its documentation store/repository is located and verified. Future sources must include URL, pattern, compatibility, license, target component and adoption status.
