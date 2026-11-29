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
