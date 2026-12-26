# MAGOS repository instructions

## Mandatory current-state reconciliation before any task
Read [MAGOS-CURRENT.md](docs/MAGOS-CURRENT.md) first, particularly its top authoritative handoff; then relevant source/runbook and append-only [MAGOS-STATUS.md](docs/MAGOS-STATUS.md). Historical blockers do not override newer verified evidence. Do not repeat completed deployment, authentication or acceptance tests absent changed code/configuration, new evidence or regression. Distinguish deployed SHA from documentation-only main HEAD, and release/readiness from business golden-path acceptance. Update CURRENT and STATUS together for material changes and reconcile affected Control Hub evidence. Do not use old chat summaries as authority over current verified records.

For production hosting, runtime authentication, or live acceptance tasks, read
[the production cPanel runbook](docs/CPANEL-PASSENGER-DEPLOY.md) first. Use its
verified host settings and commands for `runtime.myriadgreen.co.za`. Check the
host's actual checkout before any deployment. Keep the runbook current when
new host evidence changes the documented setup or acceptance status.

Use the read-only probe to verify connectivity. Record transaction write,
read-back, and duplicate replay evidence separately before declaring a source
production-ready.

## Specialist agent work (mandatory)
Read [MAGOS Agent Orchestration — Controlled Evolution V2](docs/MAGOS-AGENT-ORCHESTRATION-V1.md)
and the canonical Drive MAGOS Agent Job Allocation Matrix, Agent Constitution,
Authority/Routing Contract, Global Audit/Data Ownership, and current host runbook
before changing an agent, routing rule, approval or deployed event flow.

Route by registered JT-### to exactly one AG-###. A code snapshot or markdown
playbook is not live authority. Require tenant, jurisdiction, branch, canonical
record, immutable provider source ID, evidence, a stable idempotency key and
independent approval before any authoritative mutation. All business writes
remain exclusively through the existing EventEnvelope/governed processor and
Transaction Writer. No parallel CRM, quotes, suppliers, task or audit ledger.
Do not activate a registered-only agent or claim production-ready before
AG-013 independent QA, AG-030 approval, hosted commit parity, read-back,
replay and recovery evidence.

## Executable MAGOS work supersedes speculative agent naming

For **new working runtime functionality** start with
[Executable Workflows V1](docs/MAGOS-EXECUTABLE-WORKFLOWS-V1.md).
Name executable capabilities by business outcome, e.g. `lead-intake`,
`supplier-inbox`, `payment-evidence`. Do not create more AG-numeric roles
when a workflow/module/function suffices. Historical AG/JT IDs remain
compatibility/provenance only and are not a prerequisite for a named
workflow executing through an existing governed processor.

This instruction does **not** waive approval, identity, payment, privacy,
canonical ownership or production QA gates. A functional workflow must
pass tests and a live same-key replay/readback acceptance case before
claiming production PASS. Prefer working code and the exact failing
runtime test over new charts, documents or generic agent definitions.

## Shared HOSTAFRICA release testing (mandatory)
Use `npm run test:hostafrica` in an isolated candidate checkout; retain the exact SHA, full log and successful exit status before authorizing deployment. Never interpret a killed process as a passing test or substitute a targeted rerun for full release acceptance. See the cPanel runbook.


## Mandatory shared optimization and output-quality standard
Read [Myriad Green Search, AI Discovery and Conversion Standard](../SEARCH-AI-DISCOVERY-STANDARD.md) for every public-content, website, ecommerce, publisher or public-tool task. All MAGOS work applies relevant provenance, accessibility, data quality, security and maintainability controls; private workflows and records must never be exposed for search indexing. Public outputs require documented acceptance against the shared standard, in addition to existing authority, transaction and release gates.

## Genesis 1 — Mandatory proactive tool orchestration (owner directive, 12 December 2026)

Applies across all Myriad Green/MAGOS projects, agents, and sessions, not only the current conversation. The owner defines the business outcome; agents are responsible for selecting and proactively using the best relevant, available and authorized tools without requiring the owner to name each tool. At task intake inspect applicable project instructions, discover relevant capabilities and verify access as needed. Use Codex or available software-engineering tools for code development, debugging, tests and review; GitHub for source, version control and release evidence; WPVibe for authorized WordPress inspection and implementation; and appropriate browser, research, diagnostic, data and automation tools where they materially improve the result. Coordinate tools rather than treating them as mutually exclusive. Prefer existing systems and authoritative data; avoid redundant calls and unnecessary integrations. If a capability is unavailable, disclose the limitation, use a suitable authorized alternative and record what remains unverified. Never claim a tool was used, a test passed or a deployment succeeded without evidence. Preserve existing project boundaries, privacy, permissions, approval gates, source-of-truth ownership, backups and rollback requirements. This rule is not blanket authorization for production writes, deployments, new connections, or resuming paused automations. Record material tool use, validation, blockers and next action in the applicable project evidence. Read and apply this standing rule in every relevant future session.

## Mandatory session startup and closeout procedure (12 December 2026)
At the start of every relevant session, before making changes: (1) identify the business outcome, owning repository and applicable instructions; (2) reconcile current handoff, prior completed work, open blockers, latest Git ref and applicable live state, without repeating unchanged acceptance tests unnecessarily; (3) discover relevant authorized tools and check actual access, including Codex execution/environment when relevant, GitHub, WPVibe for WordPress, and appropriate diagnostics, research, data and automation capabilities; (4) perform independent read-only checks in parallel where supported and safe; (5) classify access and readiness as PASS, PARTIAL, BLOCKED, UNKNOWN or N/A with evidence, and choose the highest-leverage safe next action; (6) use the available tools proactively, preserve approval gates, project boundaries, backups and rollback. Do not substitute GitHub access for verified Codex execution. If Codex is unavailable, continue authorized independent work and explicitly report the missing capability. At closeout, verify changes and tests, record relevant Git SHA/live identifiers, drift, pending tasks and blockers in the existing project handoff; distinguish documentation, implementation, deployment and validation. A fresh-session startup test must independently demonstrate the applicable checks without an owner reminder before automatic startup is marked PASS. This is a mandatory agent procedure, not proof of an installed automatic launcher or authorization to deploy, add paid services, or resume paused automation.

## Mandatory native CSS first — 19 December 2026
At startup for every relevant frontend task, read and apply the [canonical native CSS first rule](https://github.com/jacquesmit/myriad-green/blob/main/docs/design/DESIGN_REFERENCE_LIBRARY.md#mandatory-native-css-first--owner-directive-19-december-2026) and the existing freeware-first visual design standard. Evaluate `:has()`, `@container`, native nesting, scroll-driven animations and View Transitions; adopt suitable native features or record justified exclusions. Verify target browser and existing stack/pipeline support, progressive fallbacks, reduced motion, accessibility, performance and functional parity before acceptance. Prefer native CSS to unnecessary JavaScript dependencies, not to required functionality. No forced migration, live change or deployment authorized. Document evidence before marking visual acceptance PASS.

Read the [MAGOS UI design standard](docs/MAGOS-UI-DESIGN-STANDARD.md) and its canonical freeware/design references for relevant frontend work.

## Executable startup and browser evidence (19 December 2026)
Run `node magos/scripts/session-preflight.js` in the repository before relevant engineering work; reconcile reported local Git state, missing policies and all TO_CONFIRM external checks manually or via verified authorized tools. A partial report is not a startup PASS. Do not deploy from this check. The existing MAGOS Runtime CI runs the offline operator-browser smoke test and retains viewport screenshots; it does not certify real authentication, live business behavior, all browser engines, full accessibility, or visual approval. Read the canonical UI standard and preserve existing release gates.

## Shared frontend QA tools — 19 December 2026
Use the [shared executable QA procedure](qa/README.md) where applicable for startup, lint, browser/accessibility/visual/performance evidence and closeout. Preserve existing project and production gates; reference actual evidence and report incomplete coverage, not a blanket PASS.

## Mandatory native JavaScript compatibility — 20 December 2026
At every relevant engineering startup, read the canonical [native JavaScript adoption and compatibility standard](docs/MAGOS-JAVASCRIPT-STANDARD.md). Run the existing preflight, inspect actual feature availability and target compatibility; use suitable native APIs only when justified, with tested compatible paths and preserved authority/release gates. Record adoption or exclusions. No forced migration or production deployment.

## Mandatory explicit conflict and contradiction reconciliation — 26 December 2026 (owner directive)
Extend existing current-state reconciliation, not replace it. At startup and handover, compare the latest explicit owner decisions, current engineering index and append-only history, registry and queue ownership, branches/PRs/source, current deployed identity and verified evidence within the relevant scope. Log material contradictions, stale or superseded instructions, duplicated assignments and evidence mismatches in the existing authoritative project records. Respect the latest explicit owner decision within its scope; verified evidence controls factual status. Do not silently reconcile conflicting facts, promote an untested capability, duplicate work or disregard the established authority and approval gates.

For each conflict capture date, competing sources, effect, resolution or pending owner decision, evidence and impacted documents/records. Resolve reversible inconsistencies with evidence; stop only the affected action and escalate consequential conflicts (cost, production, credentials, access, business data, ownership, release or client commitments) before proceeding. Preserve old decisions as history and reconcile the current documents and affected register together; mark resolved only after parity is verified. Use existing MAGOS-CURRENT, MAGOS-STATUS and Control Hub evidence, not a new parallel ledger. This documentation rule does not expand execution scope, reopen completed tasks, modify Skydive's current resume point, authorize deployment, or supersede the current execution queue.
