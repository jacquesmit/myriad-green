# MAGOS Agent and Automation Control Centre

Decision: 2026-12-07. Owner-approved roadmap addition, not implemented. Integrate with existing MAGOS dashboard and Automation Runtime V1; do not create a disconnected dashboard. Make.com-style visual workflow map.

## Scope
- Agent registry: stable ID, name, purpose, instruction sources, repository links, permissions, owner, enabled state, health, last observed timestamp.
- Automation registry: stable ID, trigger, schedule/timezone, next/last run, inputs/outputs, dependencies, execution and failure history.
- Visual graph: agents, triggers, automations, data stores and external systems as nodes; typed directed edges representing verified registered relationships. Filters, search, zoom, pan, drill-down and accessible list alternative. Distinguish configured links from observed execution and unknown/unverified links.
- Inspector: configuration, source links, run history, evidence, errors and dependencies. Never expose credentials.
- Controls: read-only inventory first; later authorized pause/resume/test with RBAC, audit, idempotency, confirmation and existing runtime safety gates. No autonomous deployment or activation implied.

## Implementation gates
1. Discover actual repositories, dashboard, runtime schemas, agent/automation inventory and integration contracts. No guessed counts.
2. Define canonical registry and graph API with provenance, freshness, unknown states and stable IDs. Reuse existing runtime data, not duplicate state.
3. Build read-only dashboard and Make.com-inspired graph; evaluate maintained graph libraries against accessibility, licensing, performance and integration. No library selected yet.
4. Verify inventory reconciliation, graph edges, run status, failures, permissions and desktop/mobile/keyboard behavior against real data.
5. Add controlled operational actions only after separate authorization and safety tests.

Status: DOCUMENTED / NOT IMPLEMENTED. Actual inventory, runtime repository and dashboard location TO_CONFIRM. Ecommerce work continues independently. This record is held in the main Myriad Green repository until the canonical MAGOS repository is located and linked; avoid duplicate implementations.
