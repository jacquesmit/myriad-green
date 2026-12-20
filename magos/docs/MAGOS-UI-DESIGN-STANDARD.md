# MAGOS UI design standard
Date: 2026-11-29
Status: DOCUMENTED PROPOSAL; implementation and production validation pending.
Companion to [MAGOS design reference integration](MAGOS-DESIGN-REFERENCE-INTEGRATION.md) and [canonical design resource register](../../docs/design/DESIGN_REFERENCE_LIBRARY.md). This policy extends rather than replaces those references.

## Owner requirement
Achieve premium interface quality without mandatory paid UI subscriptions, runtime licence keys, external component hosting, or vendor lock-in. Use free commercial-use code where appropriate; independently implement equivalent quality and functionality otherwise. Do not copy proprietary code/assets or bypass paid access. No purchase or stack migration authorized.

## Resource register
| Source | Role | Policy |
|---|---|---|
| https://60fps.design/ | Motion and micro-interaction benchmark | Reference only until exact reuse rights verified |
| https://uiverse.io/ / https://github.com/uiverse-io/galaxy | Buttons, loaders, controls | MIT UI elements; retain notices, check dependencies |
| https://ui.watermelon.sh/ / https://registry.watermelon.sh/ | Dashboard, layout and component benchmark | Free open-source catalogue; verify exact component licence and dependencies before adoption |
| https://ui.shadcn.com/ / https://github.com/shadcn-ui/ui | Owned source components | MIT; conditional on existing frontend compatibility |
| https://lucide.dev/license | Icon consistency | ISC/MIT; preserve applicable notices |
| https://tanstack.com/table | Advanced tables | Candidate; verify licence/version and stack fit |
| https://www.radix-ui.com/ | Accessible primitives | Candidate; verify licence/version and stack fit |
| https://motion.dev/ | Animation | Candidate; verify free feature scope/licence |
| https://refero.design/ | Interface hierarchy and patterns | Reference only |
Sources checked 2026-11-29 for Uiverse, shadcn, Lucide and Watermelon free catalogue. Individual component adoption not validated.

## Architecture and governance
Inspect current operator frontend first. No React/Tailwind migration by default. Establish shared design tokens, primitives, layouts, motion, and domain components in the existing architecture. Prefer native HTML/CSS/JS where sufficient. Store approved source locally, pin dependencies, record origin URL/version/licence/notice and modifications. Require reproducible builds without original catalogue access or paid credentials; distinguish zero licence fees from ongoing maintenance costs. No mandatory external service. Use approved free components or original implementations; do not add paid dependencies without owner approval.

## Quality gates
Responsive desktop/tablet/mobile; keyboard navigation and focus; target WCAG 2.2 AA; reduced motion; smooth animation target 60fps on representative devices; no layout shift from motion; coherent typography, spacing, colours and icons; loading/empty/error/success states; clear state labels; tables with appropriate filters, sorting and pagination; validated forms; light/dark themes where supported by existing architecture; performance and accessibility tests; visual regression snapshots; documented rollback. Record device, viewport, test command and results. A visual polish pass never certifies business acceptance.

## Rollout
1. Inventory existing frontend, tokens, repeated UI, dependencies and current tests.
2. Build isolated component showcase and shared primitives on a feature branch; compare to references.
3. Improve operator shell, task/exception views and core tables/forms; then CRM, jobs, quotations, procurement, finance and remaining modules incrementally.
4. Test each change against existing authorization, read-only boundaries, state semantics, transaction gates and lifecycle workflows. Preserve UNKNOWN/TO_CONFIRM and evidence visibility.
5. Integrate only through existing engineering review and release pipeline. No production deployment authorized by this document.

## Truth status
Documented proposal only. No runtime adoption, build, deployment, licence audit of specific imported components or production acceptance performed. Do not mark implementation complete until evidence exists.

## Stack compatibility gate — owner direction, 29 November 2026
Verified against candidate 267a3565a952950b68b567c42a402beb5a70a59b: MAGOS package @myriadgreen/magos-runtime 0.3.0, CommonJS, Node engine >=18, Express ^5.1.0, dotenv ^17.2.0, googleapis ^153.0.0, pdf-parse ^1.1.1. Existing operator uses native HTML/CSS/JS, same-origin assets and restrictive CSP; existing HostAfrica/cPanel/Passenger release pipeline and Node test runner remain authoritative. Previously recorded host Node 20.20.2 is historical, not a fresh host probe.
- Default: native HTML/CSS/JS and local assets. Uiverse plain CSS/HTML components are candidates after exact licence/dependency review. Watermelon UI, shadcn/ui and Radix React-specific components are design/behavior references by default, not drop-in dependencies. 60fps, Refero and Navbar Gallery are reference-only unless specific reuse rights are independently verified. Lucide local SVGs are candidates with notices; no CDN or icon package required by default. Advanced tables and animation should begin with native primitives; consider a dependency only after measurable need, licence and compatibility review.
- Do not add React, Tailwind, Vite, separate frontend server, new persistence, or external runtime UI service as a prerequisite. Preserve current CommonJS modules, API contracts, auth, CSP, canonical sources, business gates, release scripts and rollback. Existing Google/Drive integrations remain server-side. WordPress/Elementor/WooCommerce are separate website concerns; do not load MAGOS styles there automatically. Future storage or frontend changes must follow existing engineering decisions, not this UI proposal.
- For every new component record source/reference, intended integration point, dependency/licence decision, behavior tests, responsive/accessibility checks and rollback. Compare package manifest/lockfile, operator routes/assets, and CI on exact head. Passing isolated CI is not live compatibility or browser acceptance. Do not infer production deployment from Git.


## Mandatory freeware-first visual design — 17 December 2026
For every material UI/UX or visual asset task across MAGOS, the Myriad Green website and ecommerce, read and enforce the [canonical freeware-first visual design rule](https://github.com/jacquesmit/myriad-green/blob/main/docs/design/DESIGN_REFERENCE_LIBRARY.md#mandatory-freeware-first-visual-design-rule--owner-directive-17-december-2026). This extends Genesis 1: proactively evaluate the entire relevant design-reference library and actually use suitable free/open-source resources, including authorized Adobe and Canva free capabilities, without an owner reminder. Record adoption or justified exclusions, licence and compatibility, before/after browser evidence and functional regression checks. No paid purchase, forced framework migration or live deployment authorized. Visual acceptance cannot PASS without the canonical rule's evidence.

## Mandatory native CSS first — 19 December 2026
At startup for every relevant frontend task, read and apply the [canonical native CSS first rule](https://github.com/jacquesmit/myriad-green/blob/main/docs/design/DESIGN_REFERENCE_LIBRARY.md#mandatory-native-css-first--owner-directive-19-december-2026) and the existing freeware-first visual design standard. Evaluate `:has()`, `@container`, native nesting, scroll-driven animations and View Transitions; adopt suitable native features or record justified exclusions. Verify target browser and existing stack/pipeline support, progressive fallbacks, reduced motion, accessibility, performance and functional parity before acceptance. Prefer native CSS to unnecessary JavaScript dependencies, not to required functionality. No forced migration, live change or deployment authorized. Document evidence before marking visual acceptance PASS.
