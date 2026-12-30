# MAGOS status

> **HISTORICAL ENGINEERING LOG — current authority is [MAGOS-CURRENT.md](MAGOS-CURRENT.md).** The 25 November release `b5e73575e092ef6abf39842e3ffb9ff44a45084e` and subsequent 26 November release `e563f3918291f1130a89785d17d47ca281813dd6` are historical release receipts, not evidence of current deployed identity or readiness. Whole-business golden path remains unverified.

Reviewed 19 November 2026 (SAST). Git baseline [`fbd6596`](https://github.com/jacquesmit/myriad-green/commit/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f). Branch reconciliation is **PARTIAL**. Release 0 production acceptance is **BLOCKED**.

This is the proposed single current status record for MAGOS. Once merged to `main`, update it in the same pull request as material changes to architecture, implementation or validation. Update it after a production check with a timestamp, deployed SHA and a reference to redacted evidence or the existing Audit_Tests register. The cPanel runbook owns hosting procedures, Git owns code provenance, and the existing MGOS registers own business records and audit results.

## Current architecture

MAGOS is the Node.js execution layer in this repository. Adapters emit an EventEnvelope. The decision processor resolves canonical IDs and either requests review or produces a governed TransactionPlan. The P3 writer enforces source ownership, idempotency and read-back for authoritative writes. The operator dashboard is designed as a read-only view of existing MGOS source records, with its own read credential. See the [runtime README](../README.md) and [dashboard design](https://github.com/jacquesmit/myriad-green/blob/bff01caf744988c1fc9fb039a893014a2fb958a5/magos/docs/MAGOS-OPERATOR-DASHBOARD.md).

## Implemented capabilities

| Capability | Code evidence | Integration state |
| --- | --- | --- |
| HTTP runtime, event decision and governed transaction writer | [Runtime entrypoint](https://github.com/jacquesmit/myriad-green/blob/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f/magos/runtime/app.js) and [writer](https://github.com/jacquesmit/myriad-green/blob/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f/magos/writer/transaction-writer.js) | Present on audited main |
| Operator dashboard | [PR #38](https://github.com/jacquesmit/myriad-green/pull/38), dashboard page, source reader and tests on the operator lineage | Development branch. Reconcile with main before release |
| Stale EXECUTING recovery changes | Writer, governed runner and tests in the separate branch comparison below | Diverged. Check for equivalent main behavior and reconcile overlapping changes |

## Validated capabilities

- The [16 November recovery note](https://github.com/jacquesmit/myriad-green/blob/bff01caf744988c1fc9fb039a893014a2fb958a5/magos/docs/MAGOS-RELEASE-0-RECOVERY-2026-11-16.md) records successful historical dashboard CI at `eb2ee57`. That evidence applies to that revision. Current main and any integrated release candidate still need test evidence.
- Run the MAGOS test suite on the candidate SHA. Record suite/CI links and results for dashboard HTTP/auth, source authority, writer and replay before promoting any capability.

## Production capabilities

| Check | State | Evidence |
| --- | --- | --- |
| Runtime and authenticated Sheets/audit connectivity | Historical PASS, 10 November | [cPanel runbook](CPANEL-PASSENGER-DEPLOY.md), last verified checkout `5b29a34` |
| Current running commit and current connectivity | UNKNOWN | Public health check could not be retrieved in this review. Capture host checkout and worker evidence plus fresh read-only probe |
| Dashboard authentication and canonical read parity | BLOCKED | Requires a confirmed running revision and authenticated, source-linked records in Audit_Tests |
| Governed production business writes and replay | BLOCKED for Release 0 sign-off | Require controlled write, independent read-back and duplicate replay evidence per workflow |

## Branch reconciliation

Ahead/behind is relative to the pinned main commit above. Counts describe Git ancestry and may include equivalent changes.

| Git branch | Tip | Ahead / behind | Disposition |
| --- | --- | --- | --- |
| `codex/magos-production-intake-20261107` | [`88576e4`](https://github.com/jacquesmit/myriad-green/commit/88576e4595186e73259d5e4f32d2940ac8b4a569) | [119 / 8](https://github.com/jacquesmit/myriad-green/compare/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f...88576e4595186e73259d5e4f32d2940ac8b4a569) | Development baseline and PR #38 target. Use for provenance. |
| `codex/magos-dashboard-snapshot-20261110` | [`505d714`](https://github.com/jacquesmit/myriad-green/commit/505d7144bca7d70afca6ad0c40a9fe510406e5ae) | [118 / 8](https://github.com/jacquesmit/myriad-green/compare/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f...505d7144bca7d70afca6ad0c40a9fe510406e5ae) | Sibling of the operator branch. Review its unique commit for behavior to retain. |
| `codex/magos-operator-dashboard-v1-20261110` | [`eb2ee57`](https://github.com/jacquesmit/myriad-green/commit/eb2ee578a6f4fb7d302a5312d0d347a65744c0c5) | [118 / 8](https://github.com/jacquesmit/myriad-green/compare/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f...eb2ee578a6f4fb7d302a5312d0d347a65744c0c5) | Dashboard code and tests. Use this lineage for the dashboard candidate. |
| `codex/magos-release-0-recovery-20261116` | [`bff01ca`](https://github.com/jacquesmit/myriad-green/commit/bff01caf744988c1fc9fb039a893014a2fb958a5) | [120 / 8](https://github.com/jacquesmit/myriad-green/compare/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f...bff01caf744988c1fc9fb039a893014a2fb958a5) | Contains the operator branch. Its two additional commits change only the recovery note. |
| `magos/p5q-stale-executing-recovery` | [`3af9907`](https://github.com/jacquesmit/myriad-green/commit/3af990793b8cf01ded6ff9199bdec7decee76145) | [6 / 10](https://github.com/jacquesmit/myriad-green/compare/fbd6596272f6496f11ea1b4b60a5ad7454d6de9f...3af990793b8cf01ded6ff9199bdec7decee76145) | Separate writer and governed runner changes. Review independently against current main. |

The snapshot and operator branches diverge by one commit each. Release 0 recovery descends from the operator branch, with two additional commits and a net diff limited to its recovery note. Main also changed the runtime app, Fluent Forms and supplier email adapters, HTTP tests, and hosting documentation after the shared base. The stale recovery comparison additionally overlaps main changes to the writer and runner. Keep main behavior as the integration baseline and resolve overlapping changes explicitly.

## Decision history

- **4 October** — [Development checkpoint](https://github.com/jacquesmit/myriad-green/blob/bff01caf744988c1fc9fb039a893014a2fb958a5/magos/MAGOS_CURRENT_CHECKPOINT.md) records earlier supplier-email case evidence and governed writer decisions. Individual historical cases retain their original scope.
- **10 November** — [Dashboard PR #38](https://github.com/jacquesmit/myriad-green/pull/38) landed on the production-intake development lineage.
- **16 November** — [Release 0 recovery decision](https://github.com/jacquesmit/myriad-green/blob/bff01caf744988c1fc9fb039a893014a2fb958a5/magos/docs/MAGOS-RELEASE-0-RECOVERY-2026-11-16.md) prioritised recovery and the existing dashboard. Its branch counts are dated.
- **19 November** — Refresh branch evidence against main and propose this record as the current status index. Preserve old checkpoints and runbooks. For a superseding decision, record its date, rationale and evidence link. Prefer the newer validated evidence for the same scope and keep disputed facts open until reconciled.

## Pending work

1. Capture current cPanel branch, full SHA, tracked worktree state and running worker evidence. Run the authenticated read-only smoke checks and record a rollback SHA. Use the [cPanel runbook](CPANEL-PASSENGER-DEPLOY.md).
2. Create the integration candidate from current main. Review the snapshot-only commit and port the needed dashboard and development changes with explicit resolutions for the overlapping runtime, adapters and tests. Review stale-execution recovery in its own change set.
3. Run CI at the candidate SHA and record release acceptance results. Complete the dashboard read gate and separate business acceptance gates from the Release 0 recovery note. Link the existing Audit_Tests entries and register any unresolved exceptions.


## 21 November 2026 — Whole MAGOS integration candidate (supersedes partial feature framing)

This entry is a **development checkpoint**, not a live deployment statement. Prior 19 November source evidence remains historical.

**Product scope:** one business operating system, not one bot, one e-commerce section or 38 speculative AG roles. The canonical Control Hub `Business_Capability_Map` contains 22 business capabilities, including lead-to-cash, procurement, scheduling, variation, job costing, operations, review generation, recurring revenue, staff and assets. `Lifecycle_Gates` contains 18 phase transitions. The separate website/ecommerce estate is part of the same overall business but retains its own provider authority and release gates.

**Existing unmerged code lines:** `codex/magos-release-0-recovery-20261116` contains dashboard, commercial and job-release additions not present on main. `magos/agent-routing-v1` contains a speculative AG owner resolver. Both were inspected, not blindly merged. The new integration branch `codex/magos-agent-orchestration-v1-20261121` reuses selected components and is accessible through GitHub PR #41.

### Implemented in the current integration candidate
- A real authenticated MAGOS operator interface at `/operator`, with read-only canonical views of leads, clients, quotes, jobs, dispatch, payment allocations, procurement, suppliers, work evidence and audit exceptions. Restored existing browser JS/CSS and its tests from the recovery branch.
- Operator API `GET /v1/operator/dashboard` with a separate read-only credential, plus runtime-compatible read-only `GET /v1/operator/snapshot`.
- Read-only `GET /v1/operator/coverage` and a visible **Whole MAGOS build** navigation area, reading canonical Control Hub `Business_Capability_Map`; a failed/partial capability stays failed/partial, never automatically PASS.
- Read-only quote, deposit and job activation inspections at `/v1/operator/job-readiness/:quoteId`, `/v1/operator/deposit-evidence/:opportunityId` and `/v1/operator/job-activation/:quoteId`. Signed acceptance requires independent verification and proof-of-payment is not treated as cleared funds.
- Six named workflow entrypoints bound to existing governed event processors: Lead Intake, Supplier Inbox, Payment Evidence, Supplier Pricing, Document Intake and Document Filing. This is executable code, not autonomous LLM staff.
- Regression tests for entire command centre, authenticating credential isolation, live-source failure, duplicate IDs, operator read path, controls and workflow delegation.

### Fact / gap matrix (current Control Hub source)
| Capability groups | Current finding |
| --- | --- |
| Inbound lead capture, CRM IDs, evidence and audit | PARTIAL: existing code/data present, live ingestion parity and identity reconciliation pending |
| Qualification, estimation, quoting and client acceptance | PARTIAL: specifications and commercial logic exist; verified version/line acceptance and pricing completeness pending |
| Payment, bank clearance, procurement | PARTIAL: source controls exist; supplier/BOQ/PO/GRN end-to-end release pending |
| Scheduling, field work, job closeout | PARTIAL/FAIL: readiness and final close gates not fully implemented |
| Variations and job costing | FAIL: no independently validated full operational transaction |
| Warranty, reviews and recurring services | PARTIAL/FAIL: existing records and future triggers not yet end-to-end |
| Finance, labour, fleet and management intelligence | PARTIAL/FAIL: cash management/cost actuals and labour capacity still incomplete |
| Website, SEO and ecommerce | SEPARATE SUBSYSTEMS: must integrate via approved source connectors and explicit release gates; not complete via the MAGOS operator UI |
| Core runtime and management cockpit | PARTIAL: code and CI candidate in Git; deployed SHA, credentials, actual readbacks and branch parity not yet proven |
| Legal, risk, security and backup | PARTIAL/UNKNOWN: current access and restore evidence must be refreshed; no autonomous authorization |

**Critical distinction:** GitHub CI PASS verifies a source revision only. Runtime code is not deemed deployed. A valid read-only inspection is not permission to issue a quotation, purchase parts, schedule a client or transfer money. The existing P3 writer/business authority remains intact.

### Exact end-state acceptance before MAGOS is 'COMPLETE'
1. **RUNTIME:** checked-out host commit/worker and authenticated source probes agree with Git `main`; backup/rollback and restored worker are demonstrated.
2. **CLIENT LIFECYCLE:** real provider enquiry -> unique intake -> canonical contact/client/site/opportunity -> qualification -> evidence-backed quote version -> signed acceptance -> cleared deposit policy -> material demand -> procurement receipt -> crew schedule -> actual field work -> resolved variations -> correct final invoice -> reconciled payment -> actual job contribution -> warranty/review/recurrence, with controlled branch-specific exceptions.
3. **ACCOUNTING/OPERATIONS:** every material business status change is written only at its source of truth; payment clearance, supplier cost, profit and tax obligations remain distinct. Every transaction has audit/read-back and repeat-safe state.
4. **WEBSITE/SHOP:** public service/booking flows and approved product variants/payments/shipping/tax/engineering settings pass desktop/mobile/provider acceptance without revealing wholesale costs. No launch claim on a CSS/demo-only pass.
5. **ADMIN/SAFETY:** permissions, legal/safety obligations, staffing, asset readiness, recovery and backup tests have validated owners and evidence. The executive dashboard exposes current exceptions instead of quietly hiding them.
6. **GOVERNANCE:** all 22+ registered business capability and relevant website/shop gates are individually tested, materially complete or explicitly approved as out-of-scope with recorded owner decision. No document-only PASS.

### Exactly one highest-value dependency

**Obtain the actual HOSTAFRICA running Git SHA and authorized read-only probe evidence, then reconcile the main/recovery/integration branch against that deployed baseline.** The integrated source branch is not itself deployment evidence. Do not silently promote older recovery files wholesale or bypass client-money/supplier gates.

## State semantics
- CODED = committed source exists.
- TESTED = named SHA's CI/tests passed.
- INTEGRATED = function is connected to the application/runtime source.
- DEPLOYED = host confirmed exact running SHA.
- PRODUCTION PASS = validated source records, business state, replay and independent QA.
- COMPLETE = whole-business end-state gate met.


## 21 November 2026 — Business-action integration and canonical closeout build

### Committed implementation after whole-system Command Centre
- Integrated existing `accepted-job-execution`, `accepted-quote-job-plan`, `canonical-job-authority`, `job-commit-readback`, `quote-to-job-readiness`, and `scoped-action-gate` from the recovery branch, preserving original tests.
- Integrated existing `supplier-approval-processor`, `live-supplier-procurement`, `procurement-draft-transaction`, `procurement-issue-approval`, `supplier-procurement-readiness` and their unit/integration tests.
- Added separate bearer-style governance credentials and routes: `POST /v1/governance/create-job`, `/supplier-approval`, `/procurement-draft`, `/procurement-approve`. Their enabling secrets and trusted authority verifier(s) must be deliberately configured; missing independent approval returns REVIEW_REQUIRED. Procurement draft creates only a DRAFT and does not send a PO or authorize payment.
- Explicit generic-route denial prevents bypass through `/v1/transactions` or `/v1/events/run` for the sensitive operations.
- Added live `GET /v1/operator/job-closeout/:jobId` and a job detail UI action using *existing* `Variations`, `Project Direct Costs`, `Project Cost & Margin`, and `Job Execution` Commercial workbook tabs. Requires actual evidence and blocks stale/duplicate/approval-pending data. Does **not** mark job PAID, CLOSED or FINAL PROFIT automatically.
- Independent supplier approval attestation now required in addition to an API token; source event, status change, supplier identity and evidence must match a server-owned verifier result.

### Source-level discovery that corrects earlier planning
The Commercial workbook **already contains a `Variations` register, `Project Direct Costs`, `Project Cost & Margin`, `Labour Rates`, `Quote_Lines` and `Invoice_Lines`**. The Control Hub's CAP-010/CAP-012 wording that suggests creating an entirely new variation/cost store is historically incomplete. Reuse and normalize existing records first. Variation authority in Data_Ownership_Matrix is not yet independently proven, so a new automatic variation mutation is NOT enabled. Do not create an incompatible parallel register.

### Current strict truth state
Code changes are on PR #41, not confirmed deployed to HOSTAFRICA. Tests passing on preceding commits are not evidence of the newest exact SHA. Sensitive endpoints default to disabled or review without configured private tokens/trusted authority. No live customer funds, orders, jobs, supplier approvals or quote statuses were changed in this development continuation.

### Highest-value next execution
Run current-HEAD CI; capture deployed SHA; review release candidate against current `main`, legacy recovery and host worktree; configure private secrets and real authority verifier(s); then controlled quote-to-job and PO draft golden acceptance with record-by-record readback and duplicate replay. Following that, make actual-cost capture and variation approval authoritative in the existing Commercial workbook with policy, writer schema and independent business evidence.


## 21 November 2026 — Scheduling and business release gate integration

- `magos/processor/scheduling-readiness.js` now evaluates actual CRM `Jobs_Opportunities` and `Bookings`, Commercial `Job Execution` and `Procurement`, plus independently cleared `Payment Control` / `Payment_Allocations`. Missing crew/site/scope/materials/technical evidence and duplicate active provider bookings fail closed. Returns `READY_FOR_PROVIDER_AVAILABILITY_CHECK`, not an unauthorized Calendar/Amelia booking.
- Added `GET /v1/operator/scheduling-readiness/:jobId` and the Command Centre job-detail inspection action.
- `magos/processor/job-closeout-readiness.js` assesses existing `Variations`, `Project Direct Costs`, `Project Cost & Margin` and `Job Execution`. A calculated provisional contribution is not final net profit. No auto close/PAID transition.
- Supplier approval now requires independent verified source attestation; token possession alone cannot authorize supplier master mutations.
- Procurement DRAFT endpoint and other governed operations are source-bound and require distinct host credentials. Missing verifier/configuration is a **business release gate**, not a reason to create another parallel MAGOS app.
- Current legacy Control Hub CAP/GATE statuses must be reconciled against source code and real test evidence. The existence of an authoritative `Variations` tab is now independently observed, but its full writer owner/approval transition remains pending.

**Remaining priorities:** run current SHA CI, verify exact host checkout, validate first real controlled job / PO readback, activate approved source authority verifiers, reconcile Commercial variation ownership/schema, implement trusted field actuals and final invoice; then integrate warranty/reviews/service-due with explicit recurrence rules. External provider booking availability and bank clearance must be independently verified, never guessed from CRM snapshots.

No live website, shop, payment, customer or supplier records have been modified by the PR.


## 21 November 2026 — Integrated finance, closure and release-preflight evidence

**Source baseline:** the following changes have been merged into GitHub `main`, not asserted as deployed on HOSTAFRICA.

| Merged PR | Git merge SHA | Code delivered | GitHub test evidence |
| --- | --- | --- | --- |
| [#42](https://github.com/jacquesmit/myriad-green/pull/42) | `014cf982ccb56b5aacb9d4a54a566b632a56ce66` | Canonical invoice/cleared-allocation reconciliation, installed-part warranty and approved maintenance policy candidates, protected operator inspection APIs and Command Centre actions | MAGOS Runtime P2 and Document Extract passed on exact PR head `65ed5b7` |
| [#43](https://github.com/jacquesmit/myriad-green/pull/43) | `dd52582652c73891caf9f796b0484f4a15a151fc` | Single read-only operational close assessment joining job execution, variations, actual costs, invoice, recorded cleared allocations and aftercare | MAGOS Runtime P2 and Document Extract passed on exact PR head `f6b6a68` |
| [#44](https://github.com/jacquesmit/myriad-green/pull/44) | `8724daecf621e13cc5b331965cca2c82c865a9e5` | Authenticated running worker build SHA endpoint, host checkout vs worker SHA preflight, Google source and Control Hub evidence checks, cPanel runbook | MAGOS Runtime P2 and Document Extract passed on exact PR head `aa10125` |

### Actual development statuses

- **CODED/TESTED:** the three PR code paths above. Tests are simulated source-backed/isolated runtime regression tests, NOT live host transaction proofs.
- **INTEGRATED INTO MAIN:** PASS. GitHub `main` contains the new `receivables-reconciliation`, `aftercare-readiness`, `operational-closure`, and `release-preflight` modules and protected runtime endpoints.
- **PRODUCTION DEPLOYMENT:** NOT VERIFIED. The public health URL could not be reached through the available tool. No SSH access, deployment restart, host worker SHA or credential-backed live source read was established.
- **FULL BUSINESS OPERATION:** NOT COMPLETE. Approval sign-off, bank-confirmed clearance, trusted maintenance policy, invoice issuance, live provider replay, procurement/GRN integration, field labor actuals, aftercare dispatch and production go-live gates remain unresolved.
- **RELEASE INTEGRITY:** new read-only host command `node runtime/release-preflight.js` requires an independently approved GitHub commit SHA and the *running worker's* declaration of that same SHA. Preflight PASS is code/source readiness, not proof all 22 capabilities are complete.
- **CLIENT RECORD CHANGES:** NONE from these GitHub PRs. No invoice paid status, supplier authorization, aftercare message, job closed state or ecommerce checkout was changed.

### Highest-value next execution

From HOSTAFRICA cPanel: capture the actual working-tree and worker build SHA, verify private `MAGOS_RUNTIME_TOKEN`, separate `MAGOS_OPERATOR_READ_TOKEN`, set accurate `MAGOS_DEPLOY_COMMIT_SHA` only during an approved deployment/recycle and execute the read-only release preflight. Then run one controlled actual lead, quotation acceptance, deposit, job creation, supplier draft and closeout evidence chain with writer/read-back and same-key replay. Do not mark MAGOS COMPLETE until its operational gates have passed from authentic source records.


## 21 November 2026 — WPVibe live WordPress inspection and signing integration merge

**Live authenticated WordPress evidence (WPVibe, read-only):**
- `https://myriadgreen.co.za` connected as WordPress administrator; active theme Rey Child, WPVibe 1.20.3, PHP 8.5.13, WordPress 7.1.5 (tool-reported values).
- Active `Myriad Green Quote Acceptance Bridge` 0.3.2: code explicitly returns for customer submissions and `GET /mgos/v1/quote-acceptance/verify` always returns `verified:false`. Only owner-test signatures can presently be recorded.
- `Accept & Sign Quotation` WordPress page ID **9481** has `post_status=draft`, so it cannot be used as a published client signing destination.
- WordPress `mgos/v1` REST namespace exposes the older owner-test and verify routes but not the reviewed `verify-v2` endpoint.
- Active MAGOS Systems Calculator 3.0.0 runs as a shortcode and has no default MAGOS financial write authority.
- WPVibe authenticates WordPress only. Its WP-CLI is a PHP emulator; it does **not** inspect/deploy the independent HOSTAFRICA Node worker or Git worktree.

**Source integration:** GitHub PR [#45](https://github.com/jacquesmit/myriad-green/pull/45) was merged into `main` at commit `fe970930c15bbf6eb8989179d5fab8ded97d08ef`. It adds:
1. `magos/wordpress/mgos-reviewed-client-signature.php`: **undeployed candidate** companion for signed client receipts, private reviewer signature inspection, explicit approval evidence and authenticated `verify-v2`.
2. `magos/processor/wordpress-acceptance-verifier.js`: HTTPS-pinned source verification matched against Commercial `Quotes`, exact `Quote_Lines` active version, issued PDF and immutable signing receipt. Existing quote-to-job governed release remains protected by independently cleared funds and server-side authority.
3. `magos/processor/signed-quote-link.js` and isolated `POST /v1/governance/quote-signing-link`: creates HMAC signed client URLs only for active, issued, non-expired, exact-version quotes **after** confirming that the WordPress signing page is public and the reviewed WordPress verification route exists. Under the actual live WordPress conditions above, it correctly fails closed without emitting a link.
4. New PHP lint, static review-contract tests, Node verifier/link tests and runtime integration; the corresponding GitHub MAGOS Runtime, Document Extract and WordPress Signature Bridge workflows all returned **success** on PR head `15cfde5828fb2919139dbaee6b202a30b5c49ab9`.

**Truthmode:** CODED/CI-TESTED/INTEGRATED IN GIT = PASS. WordPress companion plugin deployed = NO. Signing page published = NO. HOSTAFRICA runtime deployed at current SHA = UNKNOWN. Customer acceptance positive end-to-end tested = NO. Entire MAGOS business operating system complete = NO. No WordPress production publishing, plugin installation, customer payments, quote status changes or job writes occurred.

**Release blocker and specific acceptance path:** Authorized server deployment access is required to install the verified companion WordPress plugin, stage and publish the quote signing page after browser acceptance, set matching secret config privately, reconcile the HOSTAFRICA Git/lsnode version, run `node runtime/release-preflight.js` and execute a controlled quote/signature/cleared-deposit/job golden transaction with source read-back. The required cPanel/SSH/worker access was not available through the WordPress-scoped WPVibe connector. Preserve live trading until these checks pass.


## 21 November 2026 — Canonical supplier allocation cost verification and operator queue

Three independently merged/tested development changes now exist on GitHub `main`:

| PR | Merge SHA | Delivered | CI result |
| --- | --- | --- | --- |
| [#50](https://github.com/jacquesmit/myriad-green/pull/50) | `e317c937e8ef1dbc7fc37252039df8967dfc05c5` | Supplier `Cost_Allocations` / `Supplier_Source_Lines` evidence reader; exact job/part/invoice/cents, reverse/supersession, allocation and external reviewer/stock checks; protected API and P3 verifier integration | MAGOS Runtime P2 and Document Extract PASS |
| [#51](https://github.com/jacquesmit/myriad-green/pull/51) | `cacd17dc719239c12056d095649e9bbd84a5446f` | Operator job-detail form for inspecting a specific supplier allocation and showing actual blocker reasons | MAGOS Runtime P2 and Document Extract PASS |
| [#52](https://github.com/jacquesmit/myriad-green/pull/52) | `032f52828c0af36e53c0cf3d27ffe92961b1da07` | Read-only job-level supplier allocation exception queue, including allocations matching opportunity but lacking job linkage, and protected operator action | MAGOS Runtime P2 and Document Extract PASS |

**Verified source finding:** existing Supplier `Cost_Allocations` contains a record with `FULLY_RECONCILED` status but an invalid placeholder `evidence_link` and self-referencing `reversal_of_allocation_id` / `supersedes_allocation_id`. The new verifier rejects this record; it does **not** silently count this as an evidenced expense.

**Source truth levels:** CODED/TESTED/MAIN = PASS for these modules. Real independent invoice-review authority and physical stock-split authority must be wired to their verified providers before positive production expense verification. A spreadsheet label alone is not a supplier invoice or goods receipt. HOSTAFRICA runtime deployment SHA and end-to-end production transactions remain UNVERIFIED. No supplier invoice, job cost, stock ledger or payment record was modified by these commits.

**Next high-leverage execution:** ground and implement independent supplier invoice-review and stock-split attestations from exact canonical source documents and approved physical allocation events. Then run a controlled single job receipt test through P3 write/readback. Preserve WooCommerce/WordPress customer production unchanged until separately accepted.


## 21 November 2026 — Supplier receipt/stock corroboration and running-worker SHA attestation

**Merged and GitHub CI PASS:**
- [PR #53](https://github.com/jacquesmit/myriad-green/pull/53) merge `093dd7a196eb8af05ac116f6b01b4a792b1f8a7c`: real Supplier `Goods_Received` + `Stock_Ledger` reconciliation is required alongside `Cost_Allocations`, supplier invoice identity, canonical part, matching Drive source ID, undamaged quantity, amount and exact negative stock issue to the job. Quotation-only, ambiguous GRN, unlinked inventory and contradictory allocation evidence fail closed. Existing independent invoice/physical stock approval remains required; no fake supplier authority is created.
- [PR #54](https://github.com/jacquesmit/myriad-green/pull/54) merge `667e382c815351143c42fbbfe97edcfad26a45cc`: runtime `/v1/runtime/build` now captures Git SHA and tracked-worktree state *at worker startup* independently from `MAGOS_DEPLOY_COMMIT_SHA`. Only matching clean checkout and declaration produce a verified fingerprint; build/readiness preflight rejects the old env-only declaration and disallows HTTP redirects on credential-bearing requests.

**Test evidence:** MAGOS Runtime P2 and MAGOS Document Extract both completed with `success` for PR #53 head `89ab8094e4494dc505982d5ec1ca221f9a87a695` and PR #54 head `38e489afd3bcbad778fa3d5672c19b527d4e51ec`. No production purchase, stock or bank record was written.

**Implementation truth:** source MERGED/CI-TESTED PASS. Independently reviewed supplier invoice and real stock release providers PARTIAL/PENDING; customer transaction acceptance test UNKNOWN; HOSTAFRICA deployed worker SHA NOT VERIFIED. The enhanced runtime must itself be deployed before the stronger build proof can be collected; a GitHub merge is not production acceptance.


## 21 November 2026 — Supplier job queue independent-authority repair (release candidate)

**Current source:** PR candidate `codex/magos-supplier-queue-authority-20261121`. The earlier #52 supplier queue was coded and exercised against blocked evidence, but its runtime route omitted `supplierCostReviewAuthority` and `supplierStockSplitAuthority`, so a real independently approved supplier allocation could never receive a positive decision through the job queue. The queue also re-read Goods Received and Stock Ledger for every allocation instead of keeping a consistent read-only view.

**Implemented in this candidate:**
- Job-queue processor now accepts and propagates *server-owned* independent reviewer and stock-split authority callbacks, never browser assertions.
- Authenticated operator route passes the existing configured authority functions.
- Canonical Supplier `Cost_Allocations`, `Goods_Received` and `Stock_Ledger` are read once for the full job inspection; unavailable dependent source fails closed.
- Queue state `INDEPENDENTLY_VERIFIED` is attainable only when exact supplier source, GRN, issue and independent callbacks all pass. No source or no configured authority is never represented as approved.
- Added positive and adverse regression tests covering matching invoices/cost cents/part quantities, missing authority and unavailable source.
- **Audit semantics:** read-only queue; never pays suppliers, creates orders, adjusts stock or marks final margin.

**Acceptance gates:** code staged in branch; GitHub CI and merge must be captured before marking CODE PASS. HOSTAFRICA worker commit still unverified, production inspector unavailable until verified deployment. WordPress quote-signing bridge remains not deployed; none of the missing source approvals may be treated as cleared.

**Highest next execution:** run exact-head CI, merge only on PASS; then inspect/repair documented live supplier allocation reversal/evidence contradictions through independently reviewed transactions, not silently writing a valid-looking status.


## 21 November 2026 — Supplier queue source-state fix and automatic Markdown evolution gate

**Merged code change:** [PR #55](https://github.com/jacquesmit/myriad-green/pull/55), Git merge SHA `365dd70b64b169baac4e292812d393484191fa7b`. This repaired `job-supplier-cost-queue.js` to pass the server-side independent invoice reviewer and stock-split authority callbacks, use a consistent source snapshot for Supplier Cost_Allocations, Goods_Received and Stock_Ledger, and return positively verified only when all independent evidence gates pass. A missing supplier ledger fails closed. Runtime P2 and Document Extract CI both passed on the reviewed PR head `7082ab38dd72976347257acc6e5d4c111dd74083`. No live cost, inventory, supplier, customer or bank row was written.

**New change in this PR candidate:** `magos/docs/MAGOS-CURRENT.md` created as the short authoritative source-of-truth index, retaining this append-only historical file and linked deployment/quote bridge runbooks. The new `magos/scripts/require-status-update.js` rejects code, tests, scripts or MAGOS workflow changes unless BOTH MAGOS-CURRENT.md and MAGOS-STATUS.md are changed in the same PR. The new `.github/workflows/magos-status-gate.yml` runs that gate using exact PR base/head SHAs and unit tests with full checkout history.

**Current truth:** gate code authored, workflow CI and branch policy enforcement TO_VALIDATE on exact PR head; host deployment, WordPress signature plugin, cleared funds release and end-to-end business acceptance remain NOT VERIFIED. Do not mark the entire system complete. Each future MAGOS code release must file current+historical Markdown along with its implementation and test evidence.


## 21 November 2026 — Finalized PR #56 + live release-boundary validation

**Update process completed and filed:** [PR #56](https://github.com/jacquesmit/myriad-green/pull/56) merged to GitHub `main` at commit `ec1510d526fa44c1b0de97436e19d125b0582beb`. Its new `MAGOS Evolving Status Gate` workflow **PASSED** (first workflow run), and the MAGOS Document Extract suite also **PASSED**. The new [MAGOS-CURRENT.md](MAGOS-CURRENT.md) is the concise first-read status pointer, while this existing document remains the append-only decisions and engineering history. The gate checks actual PR file changes and requires both files for code/agent/workflow/CI changes. **Required GitHub branch-protection enforcement remains TO_CONFIRM**; do not claim an unbypassable rule.

**Live WPVibe verification after merge:** WordPress `https://myriadgreen.co.za` connected with authenticated read access. `wp post get 9481 --field=post_status` returned `draft`; live REST `/mgos/v1` only exposed the legacy owner-test and `quote-acceptance/verify` routes, NOT `quote-acceptance/verify-v2`. Therefore customer-signing production acceptance is **FAIL** and the proposed reviewed companion is **NOT DEPLOYED**. No WordPress pages or plugins were mutated.

**HOSTAFRICA runtime:** read-only public `https://runtime.myriadgreen.co.za/healthz` and `/readyz` checks were inaccessible through the available web tool. This **does not prove an outage** and it does not prove release readiness. Worker SHA, environment configuration and P3 live transaction tests remain **UNKNOWN/TO_CONFIRM**.

**Source-of-truth status:** code and Git CI PASS for PR #55/#56; production execution not validated. Continue to reconcile `MAGOS-CURRENT.md` and `MAGOS-STATUS.md` in every subsequent MAGOS implementation PR. The next high-leverage real release gate remains a verified HOSTAFRICA deployed SHA plus WordPress customer signature plugin/page and controlled source-backed quote-to-job transaction, without customer financial writes until authorities are proven.


## 21 November 2026 — Reviewed signature vs live quote-line version: race hardening (candidate)

**Concrete source fault:** pre-existing `accept-reviewed-quote.js` applied the signed acceptance to `Quotes` with quote-state/PDF preconditions only. Its independent WordPress verifier checked `Quote_Lines` separately; a subsequent current-line revision could invalidate the signed version without changing the `Quotes` row and might be reported as accepted. Existing Commercial headers were previously inspected: `Quote_Lines` includes `quote_line_id`, `quote_id`, `quote_version`, `line_status`.

**Implementation:** read current quote lines after signature verification, verify exactly one current version equals the signed receipt, require unique quote-line IDs, add writer preconditions to each current line, and repeat version + line-ID-set readback after the P3 quote-state mutation. Record `COMMIT_READBACK_UNVERIFIED` on post-write mismatch. The general runtime token still cannot bypass protected quote-acceptance governance; payment clearing, job creation and procurement remain separate.

**Truth state:** candidate branch only, GitHub test and merge pending. No WordPress, hosting, quote, job or payment source records modified. This is not a fully atomic row-set lock against concurrent new rows: an immutable issued-document version authority is still required for production-level signed-consent guarantee. Keep whole-system production gate OPEN until validated.


## 21 November 2026 — PR #57 merge and tested quote-line version integrity

- **MERGED:** [#57](https://github.com/jacquesmit/myriad-green/pull/57) at `4b63ac60493a986a277114ed6bfb7230517ba728`.
- **Exact-head CI:** `275d69226ff582c9f670088fcfa08fbc98032af9`: MAGOS Runtime P2 #185 PASS, MAGOS Document Extract #218 PASS, MAGOS Evolving Status Gate #2 PASS.
- **What changed:** after independent reviewed WordPress signature verification, checked canonical current quote-line version and unique line IDs; added per-line P3 optimistic preconditions and readback of version and current-line set. Stale signatures, duplicates and post-write line revisions cannot be presented as verified success.
- **Production evidence:** no HOSTAFRICA live deploy or WordPress companion installation; source-level Google Sheets row-set insertion cannot be proven atomic. No quote, deposit or job ledger changes were made. Customer signing remains FAIL/NOT LIVE.


## 21 November 2026 — Reproducible reviewed client signature WordPress artifact (candidate)

**Engineering:** new `magos/scripts/package-reviewed-signature-plugin.sh` packages the existing, unchanged reviewed-signature PHP source into a single WordPress-installable folder ZIP and SHA-256 manifest. The existing `MAGOS WordPress Signature Bridge` GitHub CI now validates plugin PHP syntax and source contract, runs archive integrity/determinism tests and publishes the artifact to the run. No FTP credentials, signature data, host configuration or database contents are shipped.

**Acceptance:** GitHub CI/merge pending for candidate. The artifact is not installed automatically and WordPress `verify-v2` remains absent on the live site; page 9481 remains draft. Staging test, authenticated admin review, controlled installation, signed receipt and exact commercial quote/readback still required. Do not mark signing production-complete.

## 21 November 2026 — Merged PR #58, verified WordPress plugin ZIP packaging

- **GitHub merge:** [PR #58](https://github.com/jacquesmit/myriad-green/pull/58), commit `b4af09d03975938ab0c63ee1b850a555b3528a25`.
- **Exact PR head:** `071f7588426afc850b51f2d9862476acaf09fa53`. MAGOS WordPress Signature Bridge workflow #5 PASS (PHP lint, static signature controls, deterministic ZIP checks and ZIP upload), MAGOS Evolving Status Gate workflow #5 PASS, MAGOS Document Extract workflow #224 PASS.
- **Build outputs:** installable `magos-reviewed-client-signature.zip` and `magos-reviewed-client-signature.zip.sha256` via GitHub workflow artifact; no token, customer signature, WordPress database export or runtime secrets packed.
- **Truth:** code and CI artifacts PASS; live WordPress installation, reviewed endpoint, published client-signing page and signed quotation golden transaction NOT VERIFIED/NOT COMPLETE. HOSTAFRICA running Node SHA still NOT VERIFIED. No real customer acceptance, payment or booking was altered.


## 21 November 2026 — Exact deposit payment-event reconciliation before new job release (candidate)

**Source audit:** existing Commercial `Payment Control`, `Payment_Allocations`, `Payment_Events` headers independently inspected. The prior inspector summed `Payment_Allocations` marked `CLEARED` with any non-empty evidence reference, without verifying the backing payment event or uniqueness of allocation/event IDs. This could double count or accept stale proof.

**Implementation:** require exact deposit `payment_event_id` matching an unambiguous `Payment_Events` row with same opportunity, control, amount in cents, clearance state, cleared event type, Drive evidence, source authority and idempotency key. Reject duplicate allocation IDs, re-used bank events, invalid linked invoice/deposit identities, source read failures and malformed amounts. Zero-deposit records require separate approved release logic instead of fabricated bank clearance. Canonical job authority continues to source financial evidence from this inspector; no HTTP caller assertion is sufficient.

**Financial control limitation:** matched internal bank-event rows do not independently prove funds have reached the beneficiary bank. `independent_bank_confirmation:false` is explicit, and no job, bank, quote or supplier record has been mutated by this PR.

**Acceptance:** branch candidate `codex/magos-deposit-event-reconciliation-20261121`, exact-head Runtime P2, Evolving Status Gate, Document Extract suites and merge pending. HOSTAFRICA running worker, real payment provider/bank evidence and live job-release readback still UNVERIFIED.


## 21 November 2026 — External bank/provider settlement mandatory for governed job creation (candidate)

**Verified finding and correction:** PR #60 added exact internal Payment_Events reconciliation, but `canonical-job-authority.js` could still return `verified:true` for a job using only rows marked CLEARED in MAGOS. That is internal bookkeeping, not independent beneficiary-bank credit. To preserve "Unknown is not Yes," the protected job creation authority now takes an additional *server-owned* `bankClearanceVerifier` callback. It must be configured independently of operator/runtime tokens and must bind the exact control/opportunity/job, event IDs, cents, source BANK or PAYMENT_PROVIDER, cleared settlement and unique confirmation. Otherwise the quote-to-job transaction is REVIEW_REQUIRED; payment proof is never treated as cleared money.

**Implementation scope:** canonical-job-authority.js, runtime/app.js, unit and negative tests. Existing business records are read-only. No client, payment, purchase order or live WP production action was issued. Direct `jobAuthorityVerifier` test injection is not a live settlement provider.

**Current status:** code/test/MD candidate; CI + PR merge PENDING. HOSTAFRICA SHA, bank-provider callback, reviewed WordPress signature plugin, signed quote acceptance and actual P3 job replay remain NOT VERIFIED. Next source of truth remains [MAGOS-CURRENT.md](MAGOS-CURRENT.md); preserve this append-only history.


## 21 November 2026 — Merged financial release controls #60 and #61

**PR #60:** [canonical cleared deposit/payment-event reconciliation](https://github.com/jacquesmit/myriad-green/pull/60) merged at `834514014a431ebb7b3822a7d7ffbf16c01e7f04`; tested exact PR head `dab273b7e7a53db016ff16229a89c8718e0da94e`. MAGOS Runtime P2 #189, MAGOS Document Extract #230 and MAGOS Evolving Status Gate #8 all returned success. Actual Commercial `Payment Control`, `Payment_Allocations`, and `Payment_Events` schemas were read before implementation. Duplicate allocation or payment-event IDs, mismatched amounts/opportunities, non-cleared events, missing bank-credit evidence and zero-deposit false clearance now fail closed. Source payment-event reconciliation does not prove bank settlement.

**PR #61:** [independent bank/provider settlement authorization](https://github.com/jacquesmit/myriad-green/pull/61) merged at `be3802995169d6f596dd025e670ef8fb698452f9`; tested exact PR head `32541c32234319984befe17b22f36f1af2e13721`. MAGOS Runtime P2 #191, MAGOS Document Extract #232 and MAGOS Evolving Status Gate #9 all returned success. The server-owned canonical quote-to-job verifier now additionally requires a trusted BANK/PAYMENT_PROVIDER confirmation binding job/opportunity/control, unique cleared payment events, cents, status and confirmation ID. Missing callback or mismatch prevents governed job creation. No caller-supplied payment claims can substitute for this verifier.

**Truthmode:** CODE MERGED and CI VERIFIED = PASS; independent bank/provider callback **NOT CONFIGURED**; HOSTAFRICA deployed worker SHA **NOT VERIFIED**; reviewed WordPress signing bridge **NOT DEPLOYED/NOT VERIFIED**. No live payment, quotation, customer, job, supplier, stock or website records were mutated. This hardened gate may intentionally leave new job creation BLOCKED until trusted bank verification is integrated. Do not mark the entire MAGOS operating system production complete from this evidence.

**Next high-leverage action:** bind real credentialed beneficiary bank/provider credit confirmation to the callback, deploy the approved exact runtime SHA with rollback on HOSTAFRICA, and execute controlled positive/negative signed-quote → cleared-bank-credit → job P3 acceptance tests with readback/idempotent replay. The WP bridge remains independently blocked pending controlled installation and published-page acceptance.


## 21 November 2026 — Job-create precommit financial CAS (candidate)

**Why:** after PR #61, the bank settlement attestation passed before P3 job-create. Only quote/CRM preconditions were bound to the subsequent transaction. A bank event subsequently reversed, or allocation status altered, could leave the job approved against stale evidence.

**Changes:** added `job-payment-commit-preconditions.js`, which reuses the canonical deposit inspector and live registered `Payment Control`, `Payment_Allocations`, `Payment_Events` headers, ensures exact bank-attested unique IDs and cents, and prepares compare-and-match preconditions for all financial rows in the job-create P3 plan. The protected job executor requires authority opportunity identity and will fail without consistent evidence. The trusted bank verifier returns canonical opportunity ID. Regression cases cover valid dry-run, missing financial confirmation, mismatched opportunity, altered/revoked deposit and payment-event clearance at transaction time. Both current-state and historic MD files are included with the code candidate.

**Release classification:** CODE PENDING CI; merge PENDING; HOSTAFRICA SHA, real independent bank callback, reviewed WordPress client-signature plugin, deposit-bank integration and live P3 acceptance remain NOT VERIFIED. P3 row preconditions are not whole-sheet serializability, and no actual bank, quote or job row was mutated.


## 21 November 2026 — PR #62 merged: P3 deposit evidence compare-and-match

- **PR:** [#62](https://github.com/jacquesmit/myriad-green/pull/62); merged Git commit `5bd261451e69b35c9670d3fe4cfc636f80fd6f48`; exact tested head `5c2b9fbb368d3e734ad3cbadd8cfef0e8eb668e1`.
- **CI:** Runtime P2 run #193 PASS; Document Extract #236 PASS; Evolving Status Gate #10 PASS.
- **Code:** canonical independent bank/job authority now includes the verified opportunity ID; new `job-payment-commit-preconditions.js` generates compare-and-match checks for the exact Payment Control, Payment_Allocations and Payment_Events records. `accepted-job-execution.js` requires the attested opportunity to match the quote and extends the same P3 job-create transaction's preconditions. Tests verify rejection if a payment is reversed, reallocated, missing bank authority or modified before P3.
- **Truth:** CODE and TESTS PASS, merge PASS. HOSTAFRICA actual deployment, approved bank/provider confirmation and production golden-path job write/readback still UNKNOWN/BLOCKED. No independent bank confirmation was generated by these tests; no production transaction was executed. Whole-sheet atomicity remains an unresolved architectural limitation.


## 21 November 2026 — Bank-attested amount carried into final P3 job authorization (candidate)

**Observed engineering risk:** job-release source reconciliation could accept an internally consistent payment amount that changed after independent bank confirmation, because the previous attestation propagated the bank's event IDs but omitted `bank_confirmed_amount_cents` in the last-mile check.

**Implementation:** preserve integer bank-confirmed cents and required-deposit cents in canonical server-side authority; the job payment CAS builder now rejects missing or changed external cents and verifies source totals and deposit requirement against both bank attestations. The self-comparison validation of event ID arrays was replaced with explicit uniqueness checks. Tests cover valid sources, changed payment-event and allocation amounts together, changed required deposit and missing/mismatched bank amounts. No generated bank credentials or evidence.

**Release truth:** code and corresponding current/historical MD committed on branch; exact-head CI and merge PENDING. Real bank provider callback, reviewed signed quote plugin, HOSTAFRICA release SHA and live end-to-end transaction acceptance remain blocked/unverified. Source rows unchanged.


## 21 November 2026 — PR #63 merged; WordPress production signing source rechecked

- [PR #63](https://github.com/jacquesmit/myriad-green/pull/63) GitHub merged SHA `1acc9f8ec104c860a1a46fbe5968bed2311cfe0d`; exact CI head `879b28ba693d8c6e6ce91a0c4e3f620f80a9a4f3`; Runtime P2 #195 PASS, Document Extract #240 PASS, Evolving Status Gate #11 PASS. Exact independent bank cents now survive through P3 precommit checks and reject internal event/allocations amount changes with unchanged payment identifiers.
- Read-only authenticated WPVibe confirmed client page post `9481` is still `draft`; `mgos/v1` exposes legacy `verify` and owner-test only, not `verify-v2`. Legacy deployed source `mgos-quote-acceptance` v0.3.2 explicitly returns on non-owner-test Fluent submissions. No client signature or production deployment was performed. No permissions or plugin state were changed.
- Whole MAGOS is NOT production-certified; bank/provider callback, reviewed WP plugin installation, HOSTAFRICA running SHA, client signature end-to-end and golden transaction remain open.


## 21 November 2026 — Reviewed WordPress client acceptance purpose isolation (candidate)

**Source defect:** the candidate companion client-signature plugin rejected owner-test tokens but allowed any other signed purpose value, including missing/unknown purpose. The admin reviewer accepted a generic drive.google.com HTTPS link; this did not uniquely identify a signed receipt file.

**Implementation:** require exact signed purpose `CLIENT_ACCEPTANCE` before storing a pending client signature receipt; insist on file-specific `https://drive.google.com/file/d/<id>` evidence during human approval and private `verify-v2` response. Added static source regressions; PHP lint, package SHA and all relevant GitHub CI pending. No client signing data, live WordPress plugins/pages or customer transactions were modified.

**Release state:** branch candidate `codex/magos-client-signature-purpose-isolation-20261121`, CI/merge pending. Real production WordPress install, published signing page and server-side source receipt verification remain not done.


## 21 November 2026 — PR #64 merged with reviewed WordPress plugin release artifact

- GitHub [PR #64](https://github.com/jacquesmit/myriad-green/pull/64) merged at `f515b707c7d357d3928d17e5d721b83cc22f04e5`; exact PR head `0d8400c704e6a6ec7885692875c42a24b518a9cb`. WP Signature Bridge #7 PASS, Document Extract #244 PASS, Evolving Status Gate #12 PASS. No runtime tests were required for the PHP-only changes.
- Published GitHub Actions `magos-reviewed-client-signature-plugin` artifact ID `14725111232` (outer artifact SHA-256 `731dcf3e9b7456ddf94b8a81cdbb29703b774e5e390e1cd547f9ecdae3797eee`). Contains compiled PHP plugin archive and its SHA-256; archive expires 2026-12-21. The client submission now requires exact `CLIENT_ACCEPTANCE` purpose, and approval/verify-v2 require a file-specific Drive evidence link.
- WordPress 0.3.2 OWNER_TEST plugin remains live unchanged; client signing post ID 9481 is still a draft, no verify-v2 endpoint. No production plugin activation or customer-signature data write occurred. Full accepted-quote -> independently confirmed deposit -> P3 job launch remains NOT VERIFIED. Production release cannot be certified from this CI artifact.


## 21 November 2026 — HOSTAFRICA support inbox audit and operational deployment control candidate

**Mail evidence reviewed (real Gmail threads):** #9342462 enabled cPanel jailed shell on 28 September; #3622207 HOSTAFRICA identified stale `lsnode` workers on 9 November and confirmed an app-specific targeted recycle, fresh `app.js` worker and health P5 on 11 November; Vincent M. validated the scoped process command against the current LiteSpeed configuration on 12 November. Ticket #3622207 auto-closed 16 November because of 72 hours without a response; it was not latest source deployment acceptance. GitHub's 3 November notification states the `MAGOS cPanel Git Push` fine-grained PAT expired; this is a possible Git fetch/push blocker, not evidence read-only fetch has failed.

**External execution:** a reply was sent 21 November from the business Gmail account to HOSTAFRICA support in ticket thread #3622207, asking to reopen it and obtain actual current Git SHA, tracked status, private origin/main accessibility, Node runtime and worker configuration, and controlled deployment support without sharing secrets or blindly overwriting live code. Awaiting new support evidence; message transmission is not completion.

**Engineering:** authored new `scripts/hostafrica-release.sh` with safe `inspect`, manually gated `deploy`, approved exact SHA check, Git remote check, safe worktree requirement, restricted rollback receipt, existing Node environment test, HOSTAFRICA-approved MAGOS-specific worker recycle, and authenticated postdeployment preflight. Added regression tests and the trigger to `MAGOS Runtime P2`. The script cannot execute remotely from ChatGPT without cPanel access. It does not fabricate a deployed SHA, change cPanel secrets, install dependencies, publish WordPress, or change financial data.

**State:** CODE CANDIDATE; CI/merge PENDING; last verified deployment P5 from earlier November, new GitHub `main` deployed SHA NOT VERIFIED, whole MAGOS production golden acceptance FAIL/PENDING. Next: verified shell host audit -> approved exact-SHA checkout and worker recycle -> authenticated preflight -> separate signed quote, bank cleared funds and job lifecycle acceptance.


## 21 November 2026 — PR #65 merged: controlled HOSTAFRICA release execution contract

- **Code merge:** [PR #65](https://github.com/jacquesmit/myriad-green/pull/65) at `c694c27697c5f98e07dac1450d369e9a798b0864`; exact tested PR head `3e25ecd387d6709444d87ff28da39faa555d9ef7`; MAGOS Runtime P2 CI #197 PASS, Document Extract #248 PASS, Evolving Status Gate #13 PASS.
- **Operational release:** `magos/scripts/hostafrica-release.sh` now provides read-only checkout/remote/worker inspection and an explicit approval-gated deployment with exact SHA, backup flag, rollback receipt, credential isolation, previous worktree cleanliness, remote main match, targeted HOSTAFRICA-approved worker recycle and authenticated post-deployment read-only preflight. CI tested safe refusal, non-mutating inspection and private-origin failure. Direct cPanel execution was **NOT** performed here.
- **HOSTAFRICA support:** request to reopen #3622207 SENT to confirmed support mailbox; no subsequent host output received during this build. The 3 November expired cPanel Git Push token may or may not affect private fetch; host verification still required. Read-only private Git access, running worker SHA, live business acceptance and customer signature/bank-provider release are **NOT VERIFIED**.


## 22 November 2026 — Whole-business release evidence gate (development only)

- Latest GitHub inspection: PRs #41 and #63–#65 have been merged to `main`; #65 includes the tested HOSTAFRICA release command, but no hosted checkout/worker proof is available. Main remains **not verified deployed**.
- Created branch `codex/magos-whole-system-acceptance-20261122` with new read-only acceptance evaluator, negative/positive unit regressions, and CI trigger/step. Covers 16 release boundaries; all missing gates FAIL. No provider credentials or real production evidence are presumed.
- **Fact / assumption separation:** the evaluator can check evidence structure, not the authenticity of GitHub links, bank data, customer signatures, installed WordPress plugin or running HOSTAFRICA process. Even a report with all gate documents must receive independent human/source verification. This is CODE STAGED, CI NOT YET VERIFIED, not a business-system completion event.
- Repo visibility discrepancy: the connected GitHub metadata reports `visibility: public` for `jacquesmit/myriad-green`; prior text called it private. Do not assume private-token isolation by repository visibility; review before live deploy.


### 22 November 2026 — #66 integrated; HOSTAFRICA escalation corrected

- Whole-system acceptance evaluator PR #66 merged, commit `9fc577b5b23ec696bf7aa9fdba13d98084a65dc9`. Exact source head passed MAGOS Runtime P2 workflow #199, Document Extract #252 and Evolving Status Gate #14. The 16 checks are evidence metadata gates, not live validation; independent confirmation is required before any production claim.
- HOSTAFRICA closed-ticket reply was rejected (21 November; original #3622207). New, standalone request sent to `support@hostafrica.com` on 22 November seeking a new ticket and read-only cPanel/Git/worker evidence. Await provider acceptance and response. **No host deployment occurred.**
- Remaining blockers: no confirmed running SHA, reviewed WordPress signature plugin install or published signing page, verified bank/provider settlement API, controlled end-to-end lifecycle release, ecommerce payment/fulfilment and audited backups/restore. MAGOS remains PARTIAL; not complete.


## 22 November 2026 — Aftercare maintenance recurrence service-history integrity (development branch)

- Implemented a source-level correction in `aftercare-readiness.js`: last independently evidenced service date resets recurrence; inconsistent or unsupported claims fail closed. Month-end drift corrected using intervals from the immutable anchor. Only a read-only draft service candidate is emitted.
- Regression tests appended to `aftercare-readiness.test.js`; existing runtime CI already executes this test file. Branch `codex/magos-aftercare-servicing-evidence-20261122` staging for PR, CI and merge. This does NOT schedule any recurring appointment, trigger a review, contact a client or decide warranty liability.
- Current canonical Installed_Parts schema still requires source-column verification before using new `last_service_*` values in production. Existing source authority remains unchanged.


### 22 November 2026 — PR #68 merged with exact CI evidence

- Aftercare recurrence source and regressions merged to `main`, SHA `c64e47ff7942b05c2920078a8ca0ee655ed86bf4`. Exact tested head `55e3ecf5b057c3f27c438cd373ca3efb1ab904c6`; Runtime P2 #201 PASS, Document Extract #256 PASS, Evolving Status Gate #16 PASS.
- Implementation corrects source-level recurrence interval calculations only. LAST SERVICE recorded identifiers and text evidence are NOT independent proof until real service Job Execution and attached evidence are reconciled; emitted draft candidate is not an appointment, client communication or warranty decision. HOSTAFRICA hosted version and end-to-end lifecycle remain unverified.


## 22 November 2026 — Aftercare independent service authority candidate

- Engineering defect in the last merged recurrence calculation: three asset-row values were treated as "verified" despite no independent corroboration. Branch `codex/magos-aftercare-independent-service-authority-20261122` changes the assessment to require exactly matched canonical Job Execution service receipts, with independently configured verifier function and fail-closed source failures. No real service event is fabricated.
- Regression tests: valid receipt, missing receipt, wrong client/date/source/evidence, duplicate receipts, callback exception. The existing canonical installed-date schedule remains read-only and tentative.
- **Evidence status:** CODE STAGED, CI/merge PENDING; real provider verifier/production data validation PENDING. HOSTAFRICA running SHA, WordPress signature flow, bank integration and all other production gates remain open.


## 22 November 2026 — Canonical aftercare source-schema mismatch resolved as fail-closed code (candidate)

- Live read-only spreadsheet headers confirmed: Supplier `Installed_Parts` has no last-service linkage columns and no `Service_History` sheet; Commercial `Job Execution` has job/CRM/completion state/sign-off but not exact installed-part service dates. Prior speculative fields cannot be treated as operating production columns.
- Added `service-history-verifier.js` and integration into aftercare inspection, with canonical service history plus independent Commercial execution join and human reviewed receipt. Missing/duplicated/unapproved/mismatched/unfinished records => no reset. New tests and GitHub runtime workflow wiring; both Markdown records updated.
- **Next explicit migration:** define and authorize Service_History canonical schema in Writer_Schema_Registry/Data_Ownership_Matrix and provision via controlled release, then verify actual real service evidence. No Sheets changes in this PR, no automatic review outreach, no client booking. CODE candidate; CI/merge/live acceptance PENDING.


### 22 November 2026 — Verified aftercare merges and HOSTAFRICA ticket

- PR #70 merged `3b3883281d28fbea1c52926d1caf28b0c976d363`, exact head `7037df7de9a479bb5d3c5dd9a7590a71d01ed975`, three CI workflows PASS.
- PR #71 merged `ff420aecb0d6a7c514ee474e880d09deb239430a`, exact head `5b004afa9d749f4b185f9213e470db93d9babee4`, three CI workflows PASS. Source contract includes unique reviewed Service_History plus completed signed-off Commercial Job Execution. Failure/missing canonical tab refuses to attest service.
- Connected Sheets read-only header evidence established actual schema migration dependency: 23-column Supplier Installed_Parts has no last-service fields; Supplier Service_History tab not present; Commercial Job Execution lacks installed-part and service completion date. Code integration is staged in main but real live service-history intake is **NOT** operational, no source edits or customer actions performed.
- HOSTAFRICA new ticket #3957866 acknowledgment received. Read-only checkout and running SHA, Git fetch ability, bank settlement callback, signature bridge, full golden lifecycle, and backup/restore signoff remain open. **MAGOS NOT COMPLETE**.


## 22 November 2026 — Core lead-to-cash P3 job creation integrity candidate

- **Build focus:** integrate the authoritative lead-to-paid-job spine; stop optimizing unrelated aftercare and provider coordination in place of transaction correctness.
- Found and corrected a real after-commit integrity gap. Previously P3 could report job creation success despite a changed accepted scope, CRM client or deposit field because postcommit read-back checked identifiers only. Now validate exact P3 planned CRM job state and Commercial Job Execution fields; ensure CRM client equals execution CRM ID, and fail closed on source exceptions.
- Precommit quote-to-job planner rejects missing client ID/accepted scope and pins exact quote scope to P3 source preconditions. Added direct and executor/HTTP regression tests.
- CODE STAGED; CI/merge PENDING. A committed transaction with bad read-back is `COMMIT_READBACK_UNVERIFIED`, requiring operational reconciliation; no implied rollback. No HOSTAFRICA deployment, bank payment callback, production source mutation or customer contact.


## 22 November 2026 — Accepted quote state consistency (development)

- Reconciled supported quote-line statuses across `quote-to-job-readiness` and `job-release-inspection`: `PASS` and `LINE_CONTROL_OK` are recognized consistently. Prevents a valid accepted quote from being blocked before the signed-acceptance/bank-evidence checks in `assessJobActivation`.
- Added negative/positive integration regressions to both job-release inspection and activation tests. Code candidate, CI/merge pending. No new payment authority or source write was granted; independent clearance still required for job creation.


## 22 November 2026 — Integrated canonical job journey candidate

- Added one authenticated, read-only job lifecycle inspector spanning quote, CRM/Commercial job identity, reconciled deposit event evidence, scheduling/procurement and completion/finance. Previously these existed as separate endpoints without one consistent job identity and next-action result.
- Fail-closed guards prevent ambiguous job, execution, quote, client or opportunity linking. The inspector refuses to equate Payment_Events evidence with independent provider clearance, scheduling readiness with a real Amelia/Calendar booking, or owner-review readiness with closure and payment.
- Runtime route `/v1/operator/job-lifecycle/:jobId`; new `tests/job-lifecycle.test.js` wired to Runtime P2 CI. Branch `codex/magos-unified-job-lifecycle-20261122` CODE STAGED, CI/merge PENDING. Zero customer, payment, website or supplier mutations.
- End-to-end production lead→signed quote→bank clearance→job→procurement→field→invoice→aftercare remains not validated. No false `COMPLETE` status.


### 22 November 2026 — Operational Command Centre lifecycle integration candidate

- Added a job-detail **Inspect full job lifecycle** action to existing MAGOS operator UI. Calls the governed read-only endpoint introduced in merged PR #75, and presents canonical quote, bank ledger evidence, scheduling or closure, next action, and explicit bank/production caution. No new record store or execution authority.
- Branch `codex/magos-lifecycle-command-centre-20261122` with operator-page test and both status Markdown updates. CI/merge pending; actual HOSTAFRICA deployment, bank callback, client signature acceptance and golden lead-to-paid-job remain unverified.


## 22 November 2026 — Inbound enquiries vs scraped outbound contacts (development)

- **Read-only live evidence:** Myriad Green Outreach CRM `CRM_Master` includes `lead_direction`, `record_origin`, `acquisition_source`, `first_contact_channel` and source evidence; verified initial rows classified `OUTBOUND / SCRAPER / OUTBOUND_PROSPECTING`, later customer enquiry rows `INBOUND / WHATSAPP_CLIENT_REQUEST`, and historical `UNKNOWN / DRIVE_IMPORT`. The `today_outreach` tab holds outbound tasks. The CRM contains both prospecting and real client records; membership in `CRM_Master` alone is not an inbound customer lead.
- **Engineering correction:** added `lead-provenance.js` classification and blocked scraped/outbound events from P3 inbound `LEAD_SUBMITTED` processor before planning writes. Dashboard now separates inbound, outbound (including original-outbound conversions) and provenance-review records within the existing CRM source. No new authoritative datasets or fabricated conversion.
- **QA:** new negative/positive lead processor, dashboard and browser navigation regressions. Runtime P2 workflow now explicitly tests `lead-intake.test.js`; source-level tests, CI and PR merge PENDING.
- **Remaining gates:** verify runtime UI against actual full CRM source; reconcile duplicate and UNKNOWN provenance records with source events before reclassification; validate lead-to-quote conversion by original channel; no automatic outreach or live Sheets edits. MAGOS end-to-end business acceptance remains open.


### 22 November 2026 — Verified CRM direction distribution

- Read-only `CRM_Master!BV1:BY1553`: 1,408 non-empty provenance rows in returned range, comprising 1,325 labelled OUTBOUND, 58 INBOUND, 19 UNKNOWN and 6 missing/malformed direction labels. All outbound-labelled rows in the returned provenance sample show SCRAPER origin and OUTBOUND_PROSPECTING acquisition. Treat these as direction labels, not converted opportunities or paid customer counts.
- Corrected website form origin recognition in source classifier; unknown imported and inconsistent records remain in separate provenance review. Full deduplication, verified historical conversion links and live Command Centre acceptance pending.


### 22 November 2026 — Lead segregation integrated, inbound KPI credibility candidate

- PR #77 merged `26748fd382657f2a30c9d318c771190aa95b5da7` after exact-head `f523c92ae5de0995fc3fb98eccca15b4e26f4e5e` passed Runtime P2 #219, Document Extract #278, Evolving Status Gate #29. Existing CRM_Master source columns now determine exclusive read-only client/prospect/provenance views; P3 rejects outbound prospect sources before lead writes.
- Next core correction: avoid treating every generic `LEAD` Intake_Queue type as an inbound enquiry without a source-system attestation. `operator-snapshot.js` now requires listed inbound source systems; excludes known outbound/prospecting/supplier/financial types. Regression tests added. CODE candidate / CI and merge pending.
- Actual live sales counts, deduplication and qualification need independent source tests; production UI deployed SHA NOT VERIFIED. No outreach, scraping, client or sheet modifications.


### 22 November 2026 — #78 merged, exact test evidence

- `operator-snapshot.js` inbound-source credibility regression PR #78 merged at `c5ebc0c0c676066cb7c5ebd5360ec025c656c2e0`. Exact tested head `3c5dc4ff237fa06c876562dd116eca420f1d22d6`: Runtime P2 #221 PASS, Document Extract #280 PASS, Evolving Status Gate #30 PASS.
- Source of truth remains Myriad Green Outreach CRM `CRM_Master` and `Intake_Queue`; no second lead database or fake customer classifications. #77 segregates scraper prospects from actual inbound CRM records; #78 prevents unverified generic LEAD sources from influencing inbound KPI. Preserves historical source, unknown/contradictory provenance, client conversion evidence and source record identities.
- **Next core business gate:** reconcile actual source-attributed enquiry→quote→accepted job conversion by unique canonical IDs, dedupe and verify provider evidence; deploy tested Command Centre and inspect against live CRM. This has not been completed by source-classification code. MAGOS overall production status remains NOT COMPLETE.


## 22 November 2026 — Core source-attributed conversion reporting (development candidate)

- A new read-only `attributed-conversions.js` links canonical CRM acquisition source to opportunity, quote and Job Execution, requiring exact IDs and rejecting conflicting/duplicate joins. Source-unknown records stay unknown. One scraper prospect without an opportunity is **not** counted as a lead or sale. Converted scraper origin is retained rather than rewritten to organic or inbound.
- Integrated into existing Command Centre `conversions` view and two overview metrics: attributable linked jobs and source attribution exceptions. No additional source store, legacy sheet mutation, bank provider configuration, or client outreach.
- Tests cover original source, quote and job correlation, mismatched client/quote/execution, duplicate/reused job IDs, unknown provenance and authenticated read-only dashboard. Runtime P2 workflow updated. Source-code branch pending CI and merge.
- Recorded quote ACCEPTED status is not standalone signed acceptance. Actual bank-confirmed revenue, expenses, profit, enquiry qualification and ROAS remain NOT_VERIFIED. Deployment and live historical conversion reconciliation remain pending.


### 22 November 2026 — Inbound event to canonical sales conversion linkage candidate

- PR #80 merged `e3ffdaa8382c6505b1f4b7846684da5cc96e1093`, tested head `b155611c12ee7d0d8c8baaacf5416baaafc66e22`: Runtime P2 #223 PASS; Document Extract #284 PASS; Evolving Status Gate #32 PASS.
- New `attributed-conversions.js` inbound linkage identifies actual inbound Intake_Queue events matching client+opportunity, while retaining original customer acquisition source. Duplicate event identity and conflicting CRM mapping fail closed; scraped/unknown or supplier-document events do not count as enquiries. Dashboard exposes matched inbound event number, match state and one-per-opportunity summary.
- Code candidate branch `codex/magos-inbound-to-sale-linkage-20261122`. Tests added; CI/merge pending. Client signature verification, bank provider clearance, job profitability, full production end-to-end testing and actual source data reconciliation remain open.


### 22 November 2026 — #81 exact merge receipt; end-to-end business acceptance still open

- Inbound-to-sale correlation PR #81 merged `e87ea7588138b35faa87c5feb1cd1aac3503fcc0` after exact head `27b6417b9da295399450c352903a5b326d4fa713` passed Runtime P2 #225, Document Extract #286, Evolving Status Gate #33. Original acquisition and later customer enquiry now tracked as separate concepts in the canonical read-only conversion spine; duplicate event IDs and conflicting client/opportunity links fail closed.
- Full MAGOS production release NOT COMPLETE: live runtime commit/read credential verification, signed client quote acceptance, independent bank settlement and true invoice/cost/profit attribution across one job still require authenticated end-to-end acceptance. CI PASS is code evidence only, not production certification.


## 22 November 2026 — Progress deadlines, frontend rollout and production truth control candidate

- Read-only Control Hub `Business_Capability_Map`: 22 canonical capabilities, PASS 0, PARTIAL 18, FAIL 4 (variation, profit actuals, recurring business, labour capacity). Existing code changes must not silently overwrite this source status.
- Added 4 **proposed, conditional** delivery milestones for UI pilot 25 Nov, lead-to-job pilot 4 Dec, field/finance pilot 18 Dec and whole-business release acceptance candidate 15 Jan 2027. These are planning assumptions; dates have not been user-approved or proven by live evidence. Code derives recorded PASS counts/blockers from authoritative coverage and marks missed targets when overdue.
- Real operator frontend system view now includes a milestone table, gate counts, next action and missed-target notice, all read-only with the current operator credential. No new project ledger. Full source PASS alone no longer equates to production acceptance; distinct `capability_gates_passed` and fail-closed `production_complete=false` / `production_acceptance=NOT_VERIFIED` enforced.
- Tests staged for proposed target logic, clock, overdue, missing capabilities, UI rendering, 22-PASS safety check. Production dashboard/authenticated live read and real client-to-paid-job still unverified. Branch `codex/magos-front-end-rollout-tracker-20261122`, CI/merge pending. No live business records, passwords or hosting changes.


## 22 November 2026 — Frontend deployment identity implementation candidate

- PR #83 rollout tracker merged `e7cfc8232d199b9b6e2d86651436a7d55b98af97` after Runtime P2 #227 PASS, Document Extract #290 PASS and Evolving Status Gate #35 PASS on head `d6f5628a2d0d710e310c343e5b82751d32cabb73`.
- Candidate core frontend addition: new `/v1/operator/deployment` requires the existing distinct operator credential; independent commit SHA at worker start is shown in the existing `/operator` header, or NOT VERIFIED. New tests check unauthorized denial, matching/mismatching/dirty startup checkout and zero writes.
- Source code and GitHub CI do not prove live runtime is serving this version; real hosted authenticated browser read, actual CRM/finance joins and 16-gate production acceptance remain NOT_VERIFIED.


## 22 November 2026 — Real frontend conversion funnel candidate

- Continued MAGOS frontend implementation (not only planning): read-only acquisition-source funnel with opportunities, quotes, recorded accepted quotes and linked jobs, source filter into individual canonical records, explicit no-revenue assertion, and unknown source failure handling.
- Operator conversion exception IDs now resolve to actual `REVIEW_REQUIRED` records in the department; previously the action queue could route to a non-existent detail. No new business authority, contact action or spreadsheet mutation.
- Tests staged in `operator-page.test.js` and `operator-dashboard.test.js`; branch `codex/magos-frontend-source-funnel-20261122`. CI/merge pending. Full live UI/browser and production business acceptance NOT VERIFIED; original source separation remains unchanged.


## 22 November 2026 — Issued quote validity attention queue candidate

- Built revenue-oriented read-only quote validity inspection using actual Commercial `Quotes` `Valid Until` calendar values and Johannesburg local date. Declared status `SENT/ISSUED/AWAITING_ACCEPTANCE` must be present before client-facing follow-up becomes a candidate action; `TO_CONFIRM`, draft, accepted, declined and cancelled records are held outside automatic follow-up. Missing/invalid validity requires operator review, never silent expiration.
- Added `Quote validity review` overview metric, source date/status visibility and priority `QUOTE_EXPIRED_REVIEW` action records in existing Command Centre. No source mutation, email dispatch, quote version change, discount or payment action.
- Tests in `quote-validity.test.js`, `operator-dashboard.test.js` and `operator-page.test.js`, plus Runtime P2 CI wiring. Branch `codex/magos-quote-validity-review-20261122`; CI/merge and actual production read NOT VERIFIED. Full MAGOS release gate not complete.


## 22 November 2026 — Simpro/Fergus benchmark variation workflow + fixed-time rollout target candidate

- CAP-010 / BM-010 source specification: Simpro primary and Fergus supporting. Built read-only `variation-review.js` against actual Commercial `Variations` source: original scope, documented additional work, cost/sell impact, approval state and evidence, retrospective work, invoice linkage and field proof are distinct requirements. Duplicate/missing IDs and retrospective consent fail closed. Zero-price scope changes do not bypass approval. No new financial authority or source mutations.
- Command Centre now has a `Scope variations` department, `Variations to resolve` KPI, retrospective count and review queue. Separate existing job closeout controls remain in force; code does not mark any client, quote, variation, invoice, payment or capability COMPLETE. Tests for source and frontend behavior added and CI wired.
- Recorded proposed milestone checkpoints now specify `17:00 SAST` in the existing date-aware delivery tracker; they are review checkpoints, not promises of production readiness. Target dates remain 25 Nov, 4 Dec, 18 Dec 2026 and 15 Jan 2027. Exact final production completion time is UNKNOWN while hosted SHA, signed quote, independently cleared bank receipts, genuine jobs, costing and full-system release acceptance remain unverified.
- Branch `codex/magos-variation-command-centre-20261122`; CI and merge pending. Live source read occurred without write; actual deployed frontend not certified.


## 22 November 2026 — Variation commercial checks now gate actual job closeout

- Identified gap after merging variation review: source `job-closeout-readiness.js` still relied on old approval-only variation validation and did not enforce the Simpro/Fergus commercial reconciliation performed by the new `variations` frontend. Resolved by reusing canonical `inspectVariationRegister` for both frontend and field closeout. Missing cost/sell figures, original scope, client sign-off, invoice link and completed-work proof block final financial-close review; duplicate variation IDs fail closed.
- Added **View job scope variations** drill-down on the existing job detail. No new database or paid/closed status assertion.
- Updated closeout fixture and added specific negative/regression tests and combined operational-closure test. CI/merge pending on branch `codex/magos-variation-closeout-integrity-20261122`. No live financial or customer records modified. CAP-010 production FAIL remains until owner-visible real execution and complete benchmark acceptance.


## 22 November 2026 — Benchmark CAP-019 crew-labour reconciliation candidate

- Existing `Labour Rates` and `Project Cost & Margin` source headers checked read-only. Aspire/LMN/Simpro benchmark requires real resource capacity and planned-vs-actual labour. Those workbooks contain owner-approved crew day rate and provisional crew-day calculation, but not worker-identified time entries. CAP-019 remains FAIL pending authoritative worker/actual-time evidence and scheduling acceptance.
- New `labour-reconciliation.js` calculates provisional rate × crew days with malformed/double IDs, missing inputs and mismatch exceptions; never calls the figure independently verified actual labour or job profit. `/operator` frontend now shows `Labour cost review` and per-job discrepancies plus evidence-review next action, using existing business sources.
- Regression tests and CI workflow updated; branch `codex/magos-labour-cost-reconciliation-20261122` awaiting CI/merge. Source data and financial records unchanged; hosted frontend/deployment not verified.
- CAP-010 actual job-closeout enforcement [PR #89](https://github.com/jacquesmit/myriad-green/pull/89) merged `b7578772087d30cddbfdbb0401f723f6cfbcd538`, tested head `b7ee8deb9499f0f7eb7dd59808639a7bf038e930`: Runtime P2 #237 PASS; Document Extract #301 PASS; Evolving Status Gate #41 PASS.


## 22 November 2026 — Client RFQ leakage fix (read-only canonical source inspection; candidate)

- Compared actual `CRM_Master`, `Intake_Queue`, `Jobs_Opportunities` live headers against MAGOS ingestion/attribution code. Confirmed customer RFQ `INT-20260727-GMAIL-0008` has immutable Gmail event ID and matched canonical CRM/opportunity IDs, but old code excluded `RFQ` categorically to avoid supplier mail pollution. Another legacy row has visibly malformed source schema, so no global RFQ trust is safe.
- Implemented shared `isCanonicalCustomerRfq` requiring inbound provider + canonical linked record state, valid identities, non-supplier and non-outbound classification. Reused in operator inbound enquiries and conversion attribution, with explicit tests for customer qualification, supplier ID/document exclusion, missing links, self-test and outbound signals. No change to customer financial/job record; no automatic messages.
- CI and merge pending for `codex/magos-customer-rfq-canonical-inbound-20261122`. The live dashboard and source-to-job commercial receipts remain NOT VERIFIED; CAP-001/002 remain PARTIAL.


## 22 November 2026 — Frontend production release acceptance preflight candidate

- Strengthened existing `runtime/release-preflight.js` to block a release that has healthy `/healthz` but broken/absent `/operator`, `/operator.js` or `/operator.css`, wrong operator-specific process SHA, insecure read credential separation, unavailable canonical departments or entirely empty CRM/job/quote source records. Check metadata only; no source writes, hosted mutation, secrets or customer-row output.
- Updated regression tests in `release-preflight.test.js` to require new operator checks, and fail closed for shell/asset missing, stale operator identity, writer-token operator access, missing source reads and fabricated zero-value dashboard. Existing HostAfrica controlled deployment script already runs this preflight, so no second deployment system was created.
- Source implementation branch `codex/magos-frontend-release-acceptance-20261122`; CI/merge pending, live HostAfrica fingerprint and actual browser login still NOT VERIFIED. Frontend 25 Nov 2026 and full MAGOS 15 Jan 2027 remain provisional SAST 17:00 checkpoints, not success claims.


## 22 November 2026 — Unified operator cross-record navigation candidate

- Reused existing CRM, opportunity, quote, job, financial, field, labour, variation and procurement screen projections to add exact-ID-only navigation between modules. This directly addresses the user requirement that MAGOS be one operating system, not a set of disconnected benchmark-derived screens.
- Added `operator-crosslinks.js` and server-projected `related` records; frontend renders safe **Related MAGOS work** drill-down. No matching by client name/phone, no link through contradictory canonical IDs, duplicate IDs, unavailable registers or attribution exception records. Max 30 links per detail with overflow status. Read-only.
- Added tests in `operator-crosslinks.test.js`, `operator-dashboard.test.js`, `operator-page.test.js`, and Runtime P2 CI wiring. Candidate branch `codex/magos-canonical-cross-record-navigation-20261122`; CI/merge pending. Hosted running SHA and user browser acceptance remain NOT VERIFIED; overall 22 capabilities and 16 production release gates unchanged.

- Initial PR CI exposed that source-linked accepted quotations were absent from the Quotes workspace because the original action queue projection only returns pending/unconverted quotes. Corrected the **underlying real dashboard**: preserve historical/accepted-linked quote records for owner search and exact contextual job links while retaining pending KPI semantics. Additional test added; requires fresh CI before merge.


## 22 November 2026 — Preserve completed jobs for closeout, WPVibe verified read-only

- Fixed operational usability defect: Jobs workspace dropped completed jobs because it used the active-only projection. Now uniquely identified job records stay available for closeout, warranties, evidence and financial review while the Active jobs KPI remains active-only and **Jobs on record** counts recorded jobs. Historical or cancelled status is shown verbatim and is **not** evidence of paid or independently verified close.
- Added tests for completed work, active-only KPI, cancelled history, unconverted opportunities and duplicate-key quarantine. Branch `codex/magos-completed-job-closeout-workspace-20261122` pending CI/merge. No customer, financial or runtime source writes.
- WPVibe verified live WordPress administrative read connection and existing Amelia + quote-acceptance plugins; a WordPress plugin being installed does not demonstrate that HostAfrica Node runtime is deployed or that signed quote → cleared deposit → execution is accepted. No WordPress shop changes. Whole-system production status unchanged.


## 22 November 2026 — Active jobs KPI integrity from actual CRM statuses

- Inspected canonical live `Jobs_Opportunities` status column, plus opportunity/job IDs read-only; historical `JOB_COMPLETED_CLOSED` was incorrectly classified as active, and pre-job `NO_JOB` and `ASSESSMENT_NEEDED` sometimes already had job IDs. Old formula was "job ID exists, and status not in a short terminal exclusion list"; it overstated active jobs.
- Implemented exact-status classification `job-status-classification.js`; both snapshot and full dashboard now reserve active KPI for supported active job states. Preserves completed/historical records for warranties and closeout, introduces `job_status_review` and actionable `JOB_STATUS_REVIEW` records for contradictory or unknown statuses. No name-matching, status mutation, payroll, funds or appointment booking.
- Negative and source-vocabulary tests wired to Runtime P2 CI. Branch `codex/magos-job-lifecycle-kpi-integrity-20261122`; CI/merge pending. Hosted frontend deployment and full business acceptance not verified. Existing Simpro/Aspire/LMN benchmark and 22-capability source-of-truth remain authoritative.


## 22 November 2026 — Canonical customer signing gate in full business lifecycle candidate

- Fixed an integrated quote-to-job reporting gap: historical `ACCEPTED_QUOTE=PASS` relied on recorded quote status/scope alone, while the full lifecycle did not call MAGOS's existing WordPress trusted acceptance verifier. Now `CLIENT_SIGNED_ACCEPTANCE` is an independent read-only stage, with fail-closed provider/identity checks, immutable receipt evidence metadata and exact quote-version provenance where independently attested. An `ACCEPTED` status never substitutes for a signed client acceptance.
- Reused existing `getSignedAcceptanceVerifier()` in the protected job-lifecycle endpoint; preserved `/v1/operator/job-activation/:quoteId`, governed job creation, quote-writer rules, bank-clearance separation and owner closeout. No WordPress, client, supplier, financial or job records modified. Regression tests added for provider verification, outages, wrong scope, version/provenance and HTTP access.
- Branch `codex/magos-lifecycle-signed-acceptance-gate-20261122` awaiting CI/merge; code is not a production signed client receipt, and complete golden lead → quote → signature → deposit → job → delivery → invoice acceptance remains PENDING.


## 22 November 2026 — Verified WordPress client signing prerequisites, precise MAGOS diagnostics candidate

- WPVibe connected WordPress read-only: legacy quote bridge **0.3.2** installed, reviewed client receipt route `/mgos/v1/quote-acceptance/verify-v2` **404 rest_no_route**, client signing page ID 9481 **draft**. This is direct live evidence of why signed-quote verification is still blocked; no client approval/payment/job writes were made.
- Added shared signing readiness check with separate page/companion error codes, protected operator API and Quotes workspace **Check client signing readiness** control. Even when both dependencies pass, result is only READY_FOR_CONTROLLED_SIGNING_TEST, never complete business signing or payment authorization. Tests for failure, success candidate, HTTP token isolation and no writer invocation.
- Branch `codex/magos-wordpress-client-signing-readiness-20261122`, CI/merge pending. HostAfrica latest Node runtime SHA, signed customer receipt, WordPress companion installation, page publishing and entire MAGOS golden customer path remain NOT VERIFIED.


## 24 November 2026 — Water Intelligence / Alert Publisher V1 candidate

**Branch:** `codex/magos-water-alert-publisher-20261124`

### Implemented on candidate branch
- New deterministic module: `magos/content/water-alert-publisher.js`.
- New source/publishing policy: `magos/rules/water-alert-publisher.v1.json`.
- New dedicated system specification: `magos/docs/MAGOS-WATER-ALERT-PUBLISHER-V1.md`.
- New tests: `magos/tests/water-alert-publisher.test.js` and `magos/tests/water-alert-runtime.test.js`.
- New authenticated read-only endpoint: `POST /v1/content/water-alert/plan`.

### Functional contract
The planner accepts a municipal water notice and returns a side-effect-free publication plan. It:
1. validates registered provider and exact official domain/social account;
2. requires immutable source event identity, effective date, registered alert type and affected area;
3. derives `WATER_ALERT|<PROVIDER>|<SOURCE_EVENT_ID>` plus a content fingerprint;
4. distinguishes new post, same-source update and exact duplicate no-op;
5. classifies `ACTIVE / RECENT / HISTORICAL`;
6. maps only exact published Myriad Green area pages from a supplied site index;
7. attaches approved outage/backup-water, pump, irrigation and commerce routes;
8. prepares SEO/AEO/GEO metadata and BlogPosting/FAQ schema requirements.

### Truth state
- **CODED:** PASS on branch.
- **GITHUB CI:** PASS on PR #99 reviewed implementation head: MAGOS Runtime P2, MAGOS Document Extract Tests and MAGOS Evolving Status Gate all completed successfully.
- **RUNTIME DEPLOYED:** NOT VERIFIED.
- **WORDPRESS AUTO-PUBLISH:** NOT IMPLEMENTED.
- **LIVE CREATE/UPDATE READ-BACK:** NOT VALIDATED.
- **SAME-SOURCE REPLAY / NO DUPLICATE:** NOT VALIDATED against WordPress.
- **SITEMAP/INDEXABILITY READ-BACK:** NOT VALIDATED through the future adapter.
- **PRODUCTION COMPLETE:** NO.

This deliberately preserves the existing MAGOS boundary: the read-only planner is not a new business writer and does not use the P3 Transaction Writer to mutate WordPress. A future publisher adapter requires separate credentials, supported WordPress APIs, exact existing-post lookup and independent read-back/replay acceptance before unattended publishing is permitted.


## 24 November 2026 — Water intelligence secondary discovery lane

- Expanded Water Alert Publisher policy from official-source-only discovery to a two-lane model.
- Lane 1 remains publication-eligible only after exact verification of registered official City of Tshwane, Johannesburg Water, Rand Water or later approved municipal sources.
- Lane 2 now scans credible local news, community publications, municipal reporting and relevant public social signals for early discovery.
- Lane 2 is explicitly **not publication authority**. A secondary-only report remains `REVIEW_REQUIRED` until an official source corroborates the event.
- The active Water Alert Publisher automation was updated to use this rule while retaining dedupe, exact area-page linking, SEO/AEO/GEO, schema and post-publish verification.
- No production MAGOS runtime deployment is claimed from this documentation update.


## 24 November 2026 — Water Alert WordPress publisher candidate

**Merged prerequisite:** PR #99 → `main` at `d0320a06338b61a6e1ee87a0aead937d6c0aff38`.

**Candidate branch:** `codex/magos-water-alert-wordpress-publisher-20261124`.

### Source implementation
- `magos/wordpress/mgos-water-alert-publisher.php`: dedicated bearer-authenticated REST publication/read-back boundary.
- `magos/wordpress/assets/water-alert.css`: scoped responsive Journal alert presentation.
- `magos/content/wordpress-water-alert-publisher.js`: pinned-origin MAGOS adapter with area-page discovery, create/update call, canonical read-back, public HTML/schema check and sitemap verification.
- `POST /v1/content/water-alert/publish`: separate publisher credential; re-runs official-source and ACTIVE lifecycle gate before any CMS write.
- Existing live WordPress category/tag slugs were checked through authenticated WPVibe before being put into rules. Missing configured tags/categories fail closed; the plugin never creates them automatically.
- Reproducible package + dedicated GitHub workflow added.

### Acceptance state
- SOURCE CODED: PASS on candidate branch.
- EXACT-HEAD CI: PENDING.
- WORDPRESS PLUGIN INSTALLED: NO.
- PRIVATE PUBLISH CREDENTIAL CONFIGURED: NOT VERIFIED.
- LIVE CREATE + REST READ-BACK: NOT VALIDATED.
- LIVE PUBLIC HTML + FAQ SCHEMA: NOT VALIDATED through adapter.
- SAME-SOURCE IDENTICAL REPLAY: NOT VALIDATED live.
- SAME-SOURCE CHANGED UPDATE: NOT VALIDATED live.
- RANK MATH SITEMAP READ-BACK: NOT VALIDATED through adapter.
- HOSTAFRICA NODE SHA / DEPLOYMENT: NOT VERIFIED for this candidate.
- PRODUCTION COMPLETE: NO.

No live Journal post, client record, payment, quote, supplier or job record was changed by the Git implementation itself.


## 24 November 2026 — Water Alert Publisher PR #100 merged

- PR #100 **MERGED** to `main` at `96562c1ab2eda4ea983eced2a9e754edc508f5f8`.
- Exact PR head `7a575f8c3a534856a8acefae422a34d0326b9746`:
  - MAGOS Water Alert WordPress Publisher — PASS;
  - MAGOS Runtime P2 — PASS;
  - MAGOS Document Extract Tests — PASS;
  - MAGOS Evolving Status Gate — PASS;
  - MAGOS WordPress Signature Bridge — PASS.
- Release artifact `magos-water-alert-publisher-plugin` created, size 6,896 bytes, GitHub artifact digest `sha256:3e02b58eed858d6a591b6c07c38c4de422cdce25c0109ba795a6379919bc8fc9`.
- Connected WPVibe CLI was checked after merge. Its plugin installer supports WordPress.org-style plugin slugs and does not provide a private ZIP upload path. Therefore the reviewed artifact was **not** installed through an unsupported workaround.
- Live WordPress plugin installed/enabled = NO.
- Dedicated WordPress publisher secret configured = NOT VERIFIED.
- HOSTAFRICA Node worker at merge SHA = NOT VERIFIED.
- Live official-source create → REST read-back → public HTML/schema → sitemap → same-key replay = NOT YET EXECUTED through the merged adapter.

**Next production gate:** controlled installation of the reviewed ZIP + private `MAGOS_WATER_ALERT_PUBLISH_TOKEN` configuration on WordPress, corresponding private runtime secret on HOSTAFRICA, then one real official notice create/replay/update acceptance.


## 24 November 2026 — WordPress custom-plugin deployment audit

Created `MAGOS-WORDPRESS-PLUGIN-DEPLOYMENT-REGISTER.md` as the standing source/install/activation/feature/rollback register for custom Myriad Green and MAGOS WordPress plugins.

**Live authenticated audit:**
- MAGOS Systems Calculator 3.0.0 — ACTIVE.
- Myriad Green Quote Acceptance Bridge 0.3.2 — ACTIVE.
- Myriad Green — Native Catalog Browser 0.1.0 — ACTIVE.
- MAGOS Reviewed Client Signature Receipt 0.1.0 — NOT PRESENT in live plugin list; `verify-v2` route returns `rest_no_route`.
- MAGOS Water Alert Publisher 0.1.0 — NOT PRESENT in live plugin list; `water-alert/status` route returns `rest_no_route`.

**Governance gap:** the current source implementation for Systems Calculator, Quote Acceptance Bridge and Native Catalog Browser was not found as canonical plugin source in the current Git search. Their live activation is verified, but source-to-live reconciliation is still pending.

**Truth:** custom-plugin deployment is PARTIAL. Two reviewed plugins remain undeployed, and three live custom plugins need canonical Git-source reconciliation.


## 24 November 2026 — production release reconciliation (BLOCKED)
HOSTAFRICA ticket #3957866 (22 Nov) confirmed production HEAD `88576e4595186e73259d5e4f32d2940ac8b4a569` on `codex/magos-production-intake-20261107`, clean tracked files, readable origin/main then `780bd0f3e3ce17ba7a0ed9d34e57e8b01c8b8954`, Node 20.20.2 and two MAGOS workers started after HEAD. This is historical evidence, not today's SHA. Tickets #9342462/#3622207 (11–12 Nov) approved the existing path/account-scoped recycle; do not request support again unless controlled local recovery fails. Reuse PR #65's `magos/scripts/hostafrica-release.sh` and existing preflight; do not create a parallel deployment path. Inspect first; reconcile host-only commits before checkout; pin tested main SHA, verify backup and private environment, recycle only scoped workers, verify loaded SHA and capability-specific endpoint, retain rollback receipt. No blind pull/reset or broad process kill. A new secret requires process reload, not a new app. A P5 health response is not release identity.
24 Nov evidence: WPVibe plugin list exit 0, Water Alert Publisher 0.1.0 active; user confirmed configuration saved on both sides and website loads. Browser health P5 OK, readiness ready/auth_configured true; unauthenticated WP status 401; authenticated WP status returned NOT_FOUND for synthetic key (expected, no write). Authenticated empty POST to runtime /v1/content/water-alert/publish returned Cannot POST; expected 400 WATER_ALERT_NOTICE_REQUIRED from merged source. Runtime endpoint FAIL, actual running SHA and runtime token acceptance unverified; likely checkout lag or stale worker, not proven. No test article or server deployment performed. Do not repeat WP installation or credential setup. Next: existing controlled host release and empty POST smoke test, then real official-source acceptance/replay/update. Support escalation only after exact sanitized failure evidence. No credentials in Git or logs.


## HOSTAFRICA resource-limited regression testing — 24 November 2026
On exact candidate 78c351f4fe47370d9bdb0799dedfedd0a7d2554c, the default concurrent suite reported 614 pass / 5 fail (four SIGKILL file processes and one temporary local Git fixture assertion). Sequential rerun of all five affected files returned exit 0, 30 pass / 0 fail. Resource contention is strongly suggested, not independently proven. Actual origin/main access passed. On shared HOSTAFRICA use `npm run test:hostafrica` (Node test concurrency 1) in an isolated candidate checkout, with test-only configuration and no live business writes. Require a complete clean run, exact candidate SHA, retained log and exit 0 before approving deployment; a targeted retest does not replace the full suite. Do not upgrade npm or contact support solely for the initial failures. Full sequential suite, branch reconciliation, backup and live deployment remain pending. Production 88576e4595186e73259d5e4f32d2940ac8b4a569 preserved in verified local backup/magos-production-20261124; divergence 119/90. No production checkout or worker change. This named command is not yet a mechanically enforced release gate; PR review and exact-head tests pending.


## Production branch reconciliation — 24 November 2026
User-reported full sequential host test on pinned main 78c351f4fe47370d9bdb0799dedfedd0a7d2554c: 640 tests, 640 pass, zero fail/cancelled. This applies only to that candidate, not subsequent PR changes. Compared literal Express method/path declarations against production 88576e4595186e73259d5e4f32d2940ac8b4a569: no old literal routes missing; 24 added. Lead and supplier email adapters byte-identical. The old procurement approval HTTP regression file was absent on main despite the route remaining; restored its six tests unchanged from production in this PR to prevent regression of approval authority, generic-write denial and non-dispatch. Exact new PR-head CI and full semantic reconciliation remain pending. Old release-acceptance command was superseded in architecture by preflight and whole-system acceptance, but parity of all old checks is not yet certified. No live checkout or worker change. Verified local rollback branch points to original production SHA; not a full host backup.


## Hosted deployment incident — 24 November 2026
Exact merged candidate 4a559cfd777e65a2b797ee5b1ad6d50888d88522 passed 646/646 sequential cPanel tests (exit 0). Private application archive gzip integrity passed; original Git rollback reference retained. Deployment switched checkout and requested scoped worker recycle. Live preflight passed 10/13 checks including health, readiness, audit source, dashboard authentication isolation and 129 core records; failed running worker identity, operator deployment identity and canonical coverage. Operator restored original declaration and checkout 88576e4595186e73259d5e4f32d2940ac8b4a569, recycled worker, health returned P5 ok. Read-only diagnosis using worker PATH reproduced legacy Git rejecting -C; use child-process cwd instead, retaining exact SHA and clean tracked checkout attestation. Control Hub connector independently verified all required headers and 22 distinct valid capability IDs; hosted service-account read returned HTTP 403. Actual denial reason/identity and minimum read permission must be confirmed, not inferred or bypassed. No change to capability records. Water Alert Publisher remains installed/authenticated but live runtime integration blocked. No further production deployment until both host prerequisites pass. New correction CI and exact release validation pending.


## 25 November 2026 — final production reconciliation and publishing acceptance
Owner supplied cPanel evidence: corrected PR #104 exact merged SHA `b5e73575e092ef6abf39842e3ffb9ff44a45084e` deployed, 647/647 sequential regression tests and 13/13 read-only preflight checks PASS, zero test failures/cancellations/skips/todos. Previous 10/13 preflight failure and rollback resolved by legacy Git cwd correction and Control Hub service-account Viewer permission; 22/22 capability records readable, 129 core records, operator shell/assets and deployment identity/auth isolation PASS. PR #103 restored six regression tests and sequential host test command. Backup/rollback retained per runbook. No business writes in preflight. Capability snapshot 0 PASS/18 PARTIAL/4 FAIL out of 22; business golden path not accepted. Water Alert Publisher v0.1.0 active, dedicated authentication PASS; planner no side effects; post 10622 published and public readback PASS. Sitemap initially absent, after Rank Math save at 201 links and LiteSpeed purge exact URL confirmed; exact replay DUPLICATE_NO_OP, same ID/fingerprint, verified/public/sitemap/FAQ true. Independent factual source verification, targeted automatic sitemap refresh, genuine update test and secure scheduled unattended integration remain pending. Root cause of sitemap issue not isolated. Owner requests reader-facing content and modern journal UX/UI separately. Dashboard design and cross-business reusable execution pattern documented in MAGOS-OPERATOR-DASHBOARD.md; no frontend implementation claimed. Control Hub CORE-012 L13 note contains checkpoint. Docs-only reconciliation does not alter deployed code or require redeployment. Read CURRENT before acting.


## P0 owner-approved dashboard human authentication — 25 November 2026
**Status: DOCUMENTED / APPROVED FOR IMPLEMENTATION; not implemented or deployed.** Owner confirmed that daily dashboard use must not require cPanel, JSON files, or manually copying operator access tokens. Implement a conventional mobile-friendly sign-in with secure server-side sessions, logout, owner access, future employee role-based permissions and MFA. Prefer a maintained identity provider/library over custom password cryptography; assess existing identity/configuration first, and document provider selection and account recovery before deployment. Preserve the existing dedicated operator token as a protected transitional machine/read-only compatibility mechanism, not a browser-visible credential or human password; never embed runtime/publisher credentials in HTML, JS, URLs, logs, or client storage. Protect read endpoints by authenticated owner/session authority, deny by default, preserve existing machine API authentication and separately governed write routes. Use Secure/HttpOnly/SameSite cookies, session rotation/expiry/revocation, CSRF protections for state-changing authentication endpoints, rate limits, no credential logging, and audit successful/failed sign-ins without secrets. No public self-registration; no privilege expansion or employee access before role tests. Acceptance: mobile and desktop login, invalid/expired/revoked session denial, MFA enrollment/recovery, logout and Lock clear loaded data, unauthenticated API denial, existing operator compatibility and runtime/publisher regression tests PASS; deploy via existing tested release process with rollback and verify actual production sign-in. Do not require the owner to rotate existing credentials or repeat prior release checks absent a changed release. Keep Water Alert Publisher outstanding gates independent; no production change made by this documentation update.


## 26 November 2026 — consolidated release candidate
Combined PR #105 (owner OAuth/session controls), #106 (bounded sitemap verification), and #107 (whole-system dashboard inventories) from exact previously tested heads 80ae47f8788cae0a07ccd6e95bca591c7c291339, a624328094afdfa2eafcfb1db90b4d41c2b708fc, b60f1e48c926ae1b076b9bef73dab7eef5eb0911. Non-overlapping code copied only after base blob equality; operator.js combined navigation with authorized() session/token checks. Preserve existing main documentation. Individual CI receipts do not certify integrated release. Pending integrated exact-head CI, deployment, OAuth configuration and authenticated UI readback. Water source factual corroboration remains TO_CONFIRM; no claim of independent corroboration, no unattended publication activation. Targeted cache invalidation and genuine same-source update remain pending. Dashboard reads register labels, not live business acceptance. Existing deployed release unchanged; CORE-003 controlled canonical business write/readback/replay remains next core acceptance. No duplicate scheduler, no new authority or credentials.


## 26 November 2026 — engineering pipeline hardening candidate
- Runtime CI now covers all MAGOS paths and automatically runs the entire sequential regression suite; retained hosted-entrypoint and container smoke checks and existing release checks.
- Transaction writer CI uses Node 20, consistent with the documented hosting environment.
- Candidate commits 34808c5c and a232f53e; exact-head CI, merge and production deployment not yet verified. No new business acceptance claimed.
- Remaining: reproducible lockfile installation, branch protection, security scanning, isolated staging, and canonical CORE-003 golden-path testing. Existing production receipt unchanged.


## 26 November 2026 — shared optimization standard adopted
Owner approved SEO/AEO/GEO/AIO/AISO/LLMO/local/semantic/entity SEO/E-E-A-T/SXO/CRO/multimodal/agent-friendly acceptance across Myriad Green and MAGOS. Canonical standard: [SEARCH-AI-DISCOVERY-STANDARD.md](../../SEARCH-AI-DISCOVERY-STANDARD.md); source commit cfd0baae1a8960f623e65aa60461ebbfe8d25977. Documentation only; existing page compliance and automated gates not certified; no production change.


## 26 November 2026 — engineering package 2 reconciled
PR #109 merged at d502ead9070e4f34b6d0692131e800a3e57a542d. PR #110 exact head 30994ff0e0ca2670758ddd0c92b3b70fc05de031 passed six CI workflows; regression run 45778845421 generated artifact 15097666515 (metadata verified, content not independently downloaded). Merge rejected due to concurrent changes. Reconciled six workflow files onto main 0341c0ae86f180b295cf828e1ee5afefb0c04292 after confirming original base and current main blob equality for each. Preserved current documentation and appended this receipt. Runner action modernization and TAP retention require fresh integrated CI before merge. Git exit 128 cause, reproducible dependencies, security and CORE-003 remain pending. No production deployment or business acceptance claimed.


## 26 November 2026 — CORE-003 synthetic lead golden path candidate
Engineering package 2 PR #112 merged at b875d40419180d26c5da232f1580b40bc4780442 after six CI checks passed; regression artifact 15104589315 metadata verified; PR #110 closed as superseded. New integration tests in transaction-writer.test.js connect actual lead processor, planner and P3 transaction writer with isolated in-memory storage and identity lookup. Assert canonical intake/client/opportunity linkage, readback, audit state, exact replay no-op, and authority rejection. Fixture schema is synthetic, not live schema verification. Candidate commit ca50e1d189f3bcbca5d0d249ac0ff6cbbd05d94c awaits exact-head CI. CORE-003 remains PARTIAL pending deployed canonical business write/readback/replay; no production data or real transactions changed. Continue independent engineering work without bypassing release gates.


## 26 November 2026 — operator refresh consistency candidate
PR #113 merged at 373b22ccaea84fcb4e0c92245f4fe491e9a842ca after four CI checks passed; synthetic lead-to-writer integration accepted in CI, live CORE-003 still PARTIAL. Frontend candidate invalidates cached capability coverage after successful dashboard refresh, reloads selected capability workspace, and cancels superseded deployment identity requests on refresh/lock to avoid stale responses. Added two source-level regression assertions. Exact-head CI, native browser interaction and deployed UI readback remain pending. No new dashboard, no production change or business mutation.


## CURRENT ENGINEERING PARITY — 26 November 2026 (SAST)

**GitHub integrated baseline:** `21031d4c0db6411da80e2f63bdbc7ce6c8b2aecd`. **Last accepted production:** `b5e73575e092ef6abf39842e3ffb9ff44a45084e` (owner-reported 647/647 host tests and 13/13 preflight). Newer application changes are not verified deployed. Owner reported successful operator login and live data on 26 November; exact running SHA not independently read this session. Whole-business acceptance remains PARTIAL.

| Package | Integrated evidence | Outstanding |
| --- | --- | --- |
| CI hardening | PR #109, merge d502ead9070e4f34b6d0692131e800a3e57a542d; four CI workflows PASS | Branch protection, dependency lockfile, security scanning |
| CI modernization and TAP evidence | PR #112, merge b875d40419180d26c5da232f1580b40bc4780442; six CI workflows PASS; artifact 15104589315 metadata verified; #110 closed | Artifact contents not independently downloaded; git annotation cause unverified |
| CORE-003 synthetic lead integration | PR #113, merge 373b22ccaea84fcb4e0c92245f4fe491e9a842ca; four CI workflows PASS | Controlled live canonical write/readback/replay; not a business PASS |
| Operator refresh and deployment request guards | PR #114, merge 21031d4c0db6411da80e2f63bdbc7ce6c8b2aecd; three CI workflows PASS | Browser interaction and production readback |
| OAuth and consolidated inventories | PR #108 integrated; source implementation exists | Live OAuth configuration, authenticated acceptance and deployment |
 
**Resume:** controlled release of integrated runtime after exact candidate host tests and rollback preparation; CORE-003 and quotation/payment/job lifecycle acceptance; frontend usability in parallel. Do not interpret earlier candidate entries as unresolved merges. No production or commercial record mutation during this documentation reconciliation. Drive capability states must not be promoted on synthetic evidence alone. Full subsystem-document and Drive parity remains to be checked; this receipt reconciles the current engineering index and directly affected dashboard/lead/writer documents.



## 26 November 2026 — commercial golden path integration candidate
PR #115 merged at 83cdd7694be57a9ab1391b92797c2b9b849efc76 after three CI checks PASS. Control Hub Core_Build_Queue J4:L4 and J12:L12 updated and read back; CORE-003 and CORE-011 remain PARTIAL. Candidate 2c800a2146bf421e5dcb7b1d2142ee4b4759260b adds actual accepted-job executor + P3 writer integration using synthetic canonical stores and injected authority, asserting job/execution readback, repeated request no mutation, and payment reversal between plan and commit rejected by real writer. Existing executor replays route to REVIEW_REQUIRED before writer, not DUPLICATE_NO_OP; exact replay acceptance remains outstanding. Independent provider signatures/bank settlement, live canonical schema, production deployment and full business acceptance not proven. Exact-head CI pending. No live business writes.


## 26 November 2026 — operational action framework first slice
PR #116 merged at ff597ee773b41ac8773024e498ce465a2dd8cbc4 after four exact-head CI workflows PASS; synthetic commercial integration accepted, live acceptance and exact executor duplicate-no-op outstanding. PR #117 requirements passed three CI workflows but conflicts with new main; preserved full expanded dashboard requirements in this replacement branch. First implemented action: authenticated GET /v1/operator/actions/:action/:department/:id, fixed allowlist inspect-duplicate for leads, clients and jobs, exact ID lookup, bounded projected fields, conflict comparison, source/time and side-effect-free result; existing frontend renders matching fields within record details. No arbitrary workbook access or writes; stable physical identity, merge/rekey preview and governed correction not implemented. Added processor and HTTP tests; exact-head CI and browser acceptance pending. No deployed changes or real data correction. Continue original commercial lifecycle and independent action work in parallel. Drive synchronization outstanding.

## 26 November 2026 — PR118 inspection hardening candidate
Previous PR118 head a7507622e4901fe61398dc1961b349c3c62061f0 returned three successful CI runs; PR117 dashboard requirement additions preserved verbatim. New candidate bounds inspection source reads to 10001 rows, fails closed above 10000, limits displayed fields to 256 characters with explicit truncation, renders match sections instead of a wide table and restores cancelled duplicate controls. Added regression fixtures. Exact-head CI, browser acceptance, Drive parity and production deployment pending. No record correction authority or live writes.


## 26 November 2026 — PR118 response contract hardening
Prior head a0ee156f41f82b9bb3f24faf35f54d8d67cd8fcd returned 3/3 successful workflows (45850888698, 45850888684, 45850888701). Candidate adds complete projected-header validation, 64 KiB serialized UTF-8 result ceiling, actual displayed count, and cancellation cleanup that preserves timeout feedback. Added schema and byte-bound regression tests. Missing canonical headers now fail closed; verify deployed register schema before release. Browser acceptance, exact-head CI, production and Drive parity pending. No business writes.


## 26 November 2026 — integrated PR118 and commercial replay candidate
PR118 merged at 3c05c06229adc95104faabafce98fd2d25c57cf3 after exact head 33488a5da8288c2330fffb7e1c6ee3aef2fcbdda 3/3 CI PASS (45851395176, 45851395178, 45851395242). PR117 closed after requirements preservation. Browser/live schema/host acceptance pending. Commercial candidate binds new job creation to SHA-256 receipt in existing audit input_scope, verifies exact canonical links and current authority on replay, refuses legacy unbound receipts, preserves progressed status. Synthetic test additions; exact CI pending. No production change or business writes. Drive synchronization pending. No claim of atomic cross-workbook execution.


## 26 November 2026 — PR119 integrated and Control Hub reconciled
PR119 merged at 24dc3f16eba8c7a3662dc726d51dfffe7ad92b0b following exact-head 93e961fb2002ed85ba206837810bf4cd132fa1d5 four CI PASS (45852048228, 45852043116, 45852042992, 45852042640). PR118 merged 3c05c06229adc95104faabafce98fd2d25c57cf3; PR117 closed after requirements comparison. Control Hub Core_Build_Queue J4:L5 and J12:L12 updated and read back on 26 November; CORE-003/004/011 remain PARTIAL. Latest integrated runtime candidate not verified deployed. Last accepted production b5e73575e092ef6abf39842e3ffb9ff44a45084e remains historical evidence. Next: exact release host inspection, backup, sequential regression, authenticated preflight, browser/source-schema checks and controlled live acceptance. No live business writes. Concurrency, legacy receipt reconciliation and independent quote-version/bank authority remain open.


## 26 November 2026 — production receipt and commercial workspace candidate
Owner supplied cPanel Terminal receipt for exact release 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5: 663/663 sequential host tests PASS, zero failures/cancelled/skipped, Node 20.20.2, backup gzip integrity PASS, rollback b5e73575e092ef6abf39842e3ffb9ff44a45084e. Node-to-Bash private credential handoff via child_process.spawnSync resolved deployment blocker without exposing secrets. Terminal final STATE=DEPLOYED_AND_READ_ONLY_PREFLIGHT_PASS, 129 core records, 23 capabilities (0 PASS, 19 PARTIAL, 4 FAIL), no write side effects; BUSINESS_GOLDEN_PATH=NOT_YET_VERIFIED. Full raw preflight check list not supplied. New candidate adds automatic quote-to-job evidence workspace with existing activation/deposit endpoints, exact linked opportunity/client/payment navigation and clear separation of recorded deposit evidence from independent settlement. Read-only; existing separately authorized quote acceptance retained. CI/browser acceptance and deployment of new workspace pending; no new business writes or authorization escalation.


## 26 November 2026 — governed job creation workspace extension
PR121 initial head cda4d2d3419ef19edc39587658f8b4df4aa9c0e0 passed all three reported CI workflows. Candidate extends quotation workspace with exact job/source event inputs, separately authorized dry-run, input-bound preview, explicit confirmation, existing governed create-job endpoint, verified commit/replay feedback and timeout reconciliation warning. No browser token persistence; operator read permission remains insufficient for writes. Existing provider signature/bank authority and canonical writer unchanged. Browser execution, live provider configuration and controlled golden transaction pending. No production business mutations.


## 26 November 2026 — job delivery workspace and procurement draft candidate
PR121 merged at a0cf52cea2480111e8711ea8ada07e8753553341 after exact head e187c7b8afcdfa2ca7503a4301bb876467c57dec three CI PASS (45857942348, 45857942315, 45857942311). New candidate integrates delivery lifecycle, procurement/scheduling readiness, field proof/cost and closure/aftercare into existing job detail; bounded sequential reads, exact identity and side-effect checks, independent partial-result display. Existing actual-cost capture and verification retained. Adds job-linked internal purchase order draft preview/commit using existing governed route with input-bound preview, separate token, explicit confirmation and uncertain-result reconciliation. Closes missing operator/ingress token isolation in procurement-draft route. No supplier order dispatch or payment release. Canonical job-link authority and independent approval still need verification; no actual booking, final closure or customer outreach authorized. Source-contract tests added; exact CI, browser and production acceptance pending. Production remains owner-reported 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5. No production business writes.


## 26 November 2026 — PR122 regression repair
Initial PR122 CI failed three legacy operator-page source assertions referencing replaced individual buttons (runtime job 140044002376 and document job 140044003762); evolving status passed. Updated assertions to require integrated workspace and closure endpoint with preserved independent authorization warnings. Added explicit independent bank/actual completion warning to visible delivery stage and exact closeout schema validation. No test removals; old button labels superseded by functional workspace. Exact new CI and browser acceptance pending. Production unchanged.


## 26 November 2026 — verified production release e563f39
Owner supplied exact HostAfrica Terminal output: production checkout and running worker SHA e563f3918291f1130a89785d17d47ca281813dd6, 667/667 isolated host regression tests PASS, zero failures/cancellations/skips/todos, duration 142296.276699 ms; backup integrity PASS at ~/.magos-release-backups/20261126-184808, regression log ~/magos-release-test.ZamDno/regression.log, rollback 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5, receipt ~/.magos-release-evidence/20261126T164946Z-deployment. Credential handoff and deployment identity PASS. All 13 authenticated release preflight checks PASS: host SHA, tracked cleanliness, health, readiness, running worker SHA, audit source, workflow catalog, canonical coverage, operator shell, browser assets, deployment identity, auth isolation, canonical records. ready:true; 129 core records; 23 capabilities (0 PASS,19 PARTIAL,4 FAIL); site_complete:false; production_business_acceptance_verified:false; write_side_effects:false. STATE=DEPLOYED_AND_READ_ONLY_PREFLIGHT_PASS; BUSINESS_GOLDEN_PATH=NOT_YET_VERIFIED. PR121 and PR122 commercial/job delivery workspaces and separately governed job/PO draft controls deployed. PR122 exact head e4a4c92d20b40b92f493598f88f7d95a3353851d passed CI runs 45861116087,45861116091,45861116000. Browser interaction and controlled real-store business acceptance remain pending; do not claim operation success from deployment. Supersedes previous release and pending deployment descriptions. Next: controlled canonical lead acceptance, individual browser checks, qualification/quotation construction and governed execution; retain independent authorization. No production business records changed.


## 26 November 2026 — production quotation browser findings and corrective candidate
Owner screenshots on deployed e563f39 confirm quotation workspace renders, live automatic canonical quote/deposit inspection, related client link and governed job form. Duplicate quote remains quarantined; client signing blocked on page/bridge; draft quotation blocked on verified costing and missing payment control. No executed business mutation or job-workspace browser proof. PR123 documentation receipt merged 79d79966d7c07694bf8119d809f140efe6721ec4 after three CI PASS. Candidate extends existing bounded duplicate inspector to Quotes with exact projected fields, identity checks, conflict highlighting and canonical source link; duplicate records do not show signing/release controls. Dedicated record workspace replaces long list with back/focus control, wider responsive layout and plain-language commercial blockers. Existing canonical source and authorization preserved. No duplicate correction or quote costing authority added; signing page/companion installation and controlled acceptance remain required. Source/fixture tests added, exact CI/browser deployment pending. No production mutations.


## 26 November 2026 — quotation calculation foundation
PR124 merged c1823c48e52a688b167591dafb09f5a73c913fea after CI PASS (45863402866,45863402889,45863402892); live deployment remains e563f39. Authenticated WPVibe recheck confirms page 9481 draft and reviewed verify-v2 missing. This candidate implements pure integer-cent draft calculation with fractional quantities, direct materials/labour/other costs, selling totals, gross profit and margin, explicit positive-line margin warnings and bounded input validation. Integrated into existing nonduplicate quote workspace via operator-authenticated pure calculation endpoint, no storage or issue authority. User inputs are provisional, supplier evidence and tax treatment remain unverified; canonical Quote_Lines writer, document generation, email delivery and signing acceptance still pending. Exact CI and production browser acceptance pending. No customer records changed.



## 26 November 2026 — contextual quote action controls and exact linked-job navigation candidate

- Observed in owner screenshot: an ARCHIVED quotation offered enabled-looking acceptance and job-creation controls, although its commercial status was ineligible; routine operation required manual identifiers. Implemented status-aware read-only context in the existing quotation detail: historical/draft/unknown records expose inspection but no governed mutation form; ACTIVE may show acceptance preview; ACCEPTED may show job-release preview only while unlinked; uniquely matched linked jobs offer **Open linked job**. Contradictory or duplicate identity references remain blocked rather than guessing. Authority remains on existing server routes.
- Unit/browser-source regressions added in `magos/tests/operator-page.test.js` for archived/draft/declined/expires and exact-job match/duplicate/mismatch, no new business writes. Branch `codex/magos-quote-context-controls-20261126` CI/merge pending, production deployment and owner interaction acceptance not yet verified.


## 29 November 2026 — isolated MAGOS UI v0.1 audit
PR #128 adds scoped native CSS, local synthetic showcase, tests and design policy only; no existing operator asset, auth, route, dependency or business code changed. Exact prior candidate 6f6386bb0e22b898aca81c81ed2b5837c5ae9c05: Runtime P2 run 46279043180 (complete sequential regression and container smoke) PASS; document extraction run 46279043256 PASS; evolving status gate 46279043192 FAIL because CURRENT and STATUS were not updated. This entry reconciles that omission; revised head CI still pending. Component browser/accessibility checks, main integration and deployment remain pending. No business acceptance or production change claimed. See [UI standard](MAGOS-UI-DESIGN-STANDARD.md) and [UI audit](MAGOS-UI-AUDIT-20261129.md).


## 29 November 2026 — MAGOS UI workspace prototype
PR #128 previous audited head 436c7389f77e30047ce190fceba6c5022dbeccc8 passed all three CI workflows (46284056734, 46284056841, 46284056780). Added isolated workspace.html/css/js and fixture/filter tests; original native implementation guided by Watermelon UI, Uiverse, 60fps, Refero, shadcn/ui and Navbar Gallery as pattern references, not imported proprietary assets. No operator, route, auth, dependency or business logic changes. New head tests and browser validation pending. No production deployment or business acceptance.


## 29 November 2026 — isolated UI browser preview
PR #128 adds an allowlisted synthetic-only browser preview at `/operator/ui-preview` (workspace and component showcase). No live data, credentials, business APIs, changes to existing dashboard/authentication, or new dependencies. Public static shell follows existing operator shell pattern; CSP blocks network connections. Route tests, CI, review, approved main release and browser acceptance required; production unchanged at time of commit.


## 29 November 2026 — governed remote hosting access backlog
Status: DOCUMENTED / NOT IMPLEMENTED. User requested deferred implementation and testing of Desktop Commander with restricted SSH to HostAfrica (existing Node.js/Express/cPanel stack). WPVibe authenticated WordPress read access verified; it does not establish Node.js hosting backup or SSH access. Desktop Commander device inventory returned no connected devices. No new hosting, credentials, packages, server changes or paid subscription authorized by this backlog entry. Acceptance gates: verify hosting SSH/cPanel permissions and costs; connect authorized device; use least-privilege credentials without logging secrets; prove read-only server identity, deployment SHA, logs and backup metadata; document access revocation and rollback; separately authorize and test governed deployment via existing hostafrica-release.sh. Do not bypass production backup, CI, approval or release gates. UI preview release remains separate; Git rollback references backup/magos-production-pre-ui-20261129 and backup/magos-main-pre-ui-20261129 verified, hosting backup remains TO_CONFIRM.


## 5 December 2026 — Water alert acquisition audit and agreed completion scope

**PARTIAL — documentation/audit only; no new code, deployment or production acceptance.** The 4 December monitoring reports repeatedly recorded official social retrieval gaps despite secondary discovery. Treat those reports as historical observations, not fresh endpoint tests or proof of no outages. Repository evidence records pilot post 10622, public readback, sitemap and exact replay PASS; do not recreate the pilot or reinstall the existing publisher. Current production identity and unattended execution have not been independently revalidated in this audit.

- Reuse the existing MAGOS runtime, WordPress publisher and extraction infrastructure; no parallel app or ledger. Audit existing adapters and extraction contracts before changes.
- Implement official website/PDF and exact registered Facebook/X account acquisition with bounded retries and authorized browser/API fallback where available. Mirrors/news/community remain discovery-only. Preserve original notice URL, immutable event ID, retrieval timestamp and evidence digest; inaccessible sources remain REVIEW_REQUIRED. Native extraction first, OCR fallback for attachments; uncertain extraction must fail closed.
- Independently verify actual claims, dates/times, affected areas/tanker points and lifecycle against retrieved primary evidence, not merely domain/account or caller assertion. Same-day material changes only; preserve source key and update existing post, exact replay no-op. No fabricated restoration or test notices in production.
- Persist review/retry outcomes and run receipts in existing canonical evidence storage; expose freshness, source links, exceptions, next retry, post ID/URL and QA in the existing operator dashboard. Inspect storage ownership first.
- Preserve premium Local Water Alerts layout, visible FAQ, BlogPosting/FAQPage, Rank Math metadata, GEO, tags and exact published area/service/shop links. Validate live links before insertion.
- Implement targeted sitemap invalidation and bounded readback; verify public facts, links, canonical, index/follow, schema and exact sitemap URL. No routine global purge. Record CREATE_NEW / UPDATE_EXISTING / DUPLICATE_NO_OP or BLOCKED/REVIEW_REQUIRED with exact failure.
- Securely connect existing schedule to governed runtime route using private credential configuration; no secrets in Git/prompts. Test source failure, OCR uncertainty, secondary-only rejection, unchanged replay, legitimate same-source revision, rollback and unattended execution. Record tested SHA, CI, deployment receipt and live evidence in CURRENT/STATUS/register and Control Hub. No completion claim until all relevant gates pass.

**Next:** inspect current source adapters and publisher/cache code; implement and test on a controlled branch, then use existing host release procedure. Source retrieval root cause and exact fallback availability remain TO_CONFIRM. User approved this scope; this entry is not implementation evidence.

## 19 December 2026 — executable startup and operator browser QA candidate
Adds read-only local Git/Node/policy-file preflight with dirty checkout detection, local tracking-ref comparison (not remote freshness), and external access/handoff checks explicitly TO_CONFIRM. Two local fixture tests passed; Python browser test syntax compiled. Extends existing Runtime P2 workflow with isolated pinned Playwright and Chromium installation, real operator shell assets, synthetic rejected token, viewport screenshots (390/768/1440), keyboard focus and document overflow checks. Existing status gate covers QA files. Browser launch in current execution environment blocked (binaries absent); exact PR CI, browser evidence, branch protection, real authentication/records, full accessibility and performance acceptance remain pending. No production, runtime dependency or business data changes. Website/ecommerce QA and remaining tools require separate inventory and integration.

## 19 December 2026 — QA toolchain continuation
Original PR139 head 0df4b94: evolving status PASS; operator browser job PASS (three viewport shell/auth smoke, screenshots); container smoke PASS; Runtime and Document Extract FAILED one identical signed-quote-link HTTP test (682 pass / 1 fail) because its fixed 15 December 2026 synthetic validity expired. Updated only fixture to relative validity and separately assert expired endpoint remains blocked; production logic unchanged. Added locked isolated QA dev tools ESLint 10.17.0, Stylelint 18.2.0, axe-core 4.14.1, Lighthouse 13.9.1; Node 24 QA only, runtime unchanged. Local npm ci/lint/audit PASS (0 reported vulnerabilities); screenshot diff fixture detects changed pixels and rejects new serious/critical axe findings. Python syntax compiled; CI runs exact base comparison, Chromium/Firefox/WebKit, native CSS capabilities, Lighthouse and retains artifacts. Public-site/ecommerce read-only audit command added; actual public runs, full suite/new exact-head CI, visual review, external startup verification and required GitHub checks remain pending. No production deployment or business writes.

## 19 December 2026 — shared frontend QA merge receipt
PR139 merged `6e017dbd1b1effe1f1e8d2d4c8024968306b06c1` after exact head `1da9df76b873acda9f8ed2a71c9601930320027b` workflows PASS: Runtime P2 50484872082 (683/683 full sequential suite, container smoke, startup preflight, lint/audit, Chromium/Firefox/WebKit, axe, base visual comparison and Lighthouse steps PASS), Document Extract 50484872034, Evolving Status Gate 50484872093. Initial cached synthetic expiry fixture corrected without production logic changes; existing checkout configuration restored to avoid unrelated historical backup submodule cleanup error. Shared QA readme and future cPanel note verified on main; ecommerce rule committed independently. Live website/ecommerce audit, visual approval, full external startup parity, branch protection/required check configuration and production deployment remain unverified. Path-filtered CI checks must not be blindly made mandatory for all PRs. No production business writes or deployment.


## 19 December 2026 — external startup and required gate candidate
Adds explicit read-only `session-preflight.js --external` for approved Git origin/ref and public HTTPS website/runtime health/readiness, with stale checkout/tracking indicators; no remote ref mutation or credentials printed. Connector access, authenticated runtime, browser and handoff interpretation remain TO_CONFIRM until actually verified. Adds an always-running PR scope/aggregate check named MAGOS required checks to replace the three path-filtered PR triggers; original push/dispatch triggers preserved. Full candidate CI, unrelated-path skip case, owner/admin branch protection and fresh-session automatic invocation remain pending. No production or business data changes.



## 19 December 2026 — external startup, merge gate and sitemap continuation
PR140 merged 1d97cb0 after exact-head CI 50487768377 PASS (684/684 sequential tests); PR141 merged 1983570 after unrelated root documentation scope correctly skipped MAGOS suites; root policy now requires external startup. PC startup Git/HTTPS/public runtime health and readiness PASS, stale tracking detected, WPVibe separately authenticated. PR142 merged d8cb26d after CI 50488549218 and 50488549169 PASS: converted legacy direct-main sitemap automation to read-only static diagnostic artifact (66 preview URLs), verified live Rank Math sitemap and robots HTTP 200; no tracked sitemap/robots or production changes. GitHub admin API denied and PC gh login invalid; branch protection not activated. This candidate adds optional configured runtime build attestation and real local Chromium smoke plus policy SHA256 fingerprints; four local fixture tests PASS. Browser/identity actual PC run, current authenticated runtime credential availability, exact-head candidate CI, connector orchestration, fresh-session automatic invocation and branch enforcement remain pending. Public health not proof of authenticated build or deployed parity. No production or business data changes.



## 19 December 2026 — enforced main and responsive retest
PR143 merged 38df4f1 after exact-head 9a0c453 workflows 50488813936 and 50488813900 PASS (685/685 sequential runtime tests). PC configured Chromium smoke PASS, GitHub/public website/runtime health/readiness PASS, policy files fingerprinted; runtime authenticated build/expected deployed identity and automatic cross-connector/handoff orchestration remain TO_CONFIRM/PARTIAL. Owner restored GitHub CLI login. Main protection activated and read back: GitHub Actions app ID 15368 for MAGOS required checks and Static sitemap preview checks, strict up-to-date branch, PR requirement, administrators enforced, 0 required approvals, force pushes/deletion disabled. Negative PR144 intentionally failed static preview, GitHub mergeable_state=blocked, closed unmerged; positive PR145 both checks passed (50489677738, 50489677748), merged 9b9bbdc under active protection. All agents must use PRs; no bypass. Homepage Fluent Forms 4 misplaced CSS was moved to scoped CSS, previous values backed up, exact readback PASS, homepage-only LiteSpeed purge, syntax error absent on desktop and all three repeat viewports. No form submission, checkout, runtime deployment or indexing changes. All 9 responsive audits completed in post-form4 evidence folder; serious accessibility findings remain (see shared live QA report), restricted fetch error TO_CONFIRM, all page release gates still FAIL. Shop/product remediation pending. Root report records evidence and rollback.


## 20 December 2026 — native JavaScript startup policy and detection candidate
Introduces the canonical native JavaScript standard, root/MAGOS startup instructions and QA guidance; the existing read-only preflight fingerprints the policy and reports presence of all five optional APIs. No runtime dependency/engine change or forced migration. Isolated PC worktree based on 4c89ecb; Node 22.16.0 reports iterator helpers and Set math available, Temporal/Promise.try/RegExp.escape unavailable. All five targeted preflight tests PASS on PC, including simulated supported/unsupported detection. Earlier isolated Node 24.24.0 test also passed five targeted cases; Temporal unavailable there. Baseline external startup: GitHub and website PASS, runtime health/readiness BLOCKED (no HTTP response captured), authenticated runtime/browser/WPVibe TO_CONFIRM; overall BLOCKED, not a deployment or connector acceptance. Full exact-candidate CI and fresh-session automatic invocation pending. Production unchanged; no business writes.


## 21 December 2026 — engineering-status reconciliation

The reviewed main baseline is [`0d79f559`](https://github.com/jacquesmit/myriad-green/commit/0d79f559bf4cc4fa9568d52ef3c4cf5931bae32c); exact-main GitHub Actions [50620009709](https://github.com/jacquesmit/myriad-green/actions/runs/50620009709) and [50620009684](https://github.com/jacquesmit/myriad-green/actions/runs/50620009684) succeeded. [PR #138](https://github.com/jacquesmit/myriad-green/pull/138) remains an open draft with successful candidate CI; [PR #148](https://github.com/jacquesmit/myriad-green/pull/148) remains open with successful candidate CI. Neither is deployed acceptance evidence. The 26 November release receipt recorded below is historical: do not infer current deployed identity or readiness from main, PR checks, or a historical release. The cPanel runbook is the documented release route; DirectAdmin documentation is historical. Current hosted release parity, authenticated readiness and live business acceptance still require separate verification. Preserve the existing approval gates. Documentation only; no deployment or runtime changes.



## 21 December 2026 — read-only release readiness review

The owner supplied a fresh read-only hosting diagnostic. The running release identity and connectivity checks have been validated and the detailed evidence is retained in the private governance register. This supersedes earlier unverified current-readiness statements, not historical release receipts. Repository commit history differs from the running release; a commit count is not a release decision. Review actual candidate source impact before any deployment. [PR #138](https://github.com/jacquesmit/myriad-green/pull/138) remains an open draft and its live acceptance is outstanding. The earlier intermittent timeout was not reproduced in the retest; its cause remains unconfirmed. No production deployment, restart, configuration change or business transaction was performed. Preserve all release and live business-acceptance approval gates.

## 29 December 2026 — content distribution policy (documentation only)

**Owner-approved future capability (29 December 2026):** [MAGOS Content Publishing & Distribution V1](MAGOS-CONTENT-DISTRIBUTION-V1.md) and its [machine-readable rules](../rules/content-distribution.v1.json) define the existing operator dashboard’s selectable, governed multi-channel publishing, per-item overrides, automatic/manual/disabled profiles, receipt/replay requirements and video-only YouTube eligibility. DOCUMENTED, runtime/integrations/deployment NOT IMPLEMENTED or validated by this policy. Reconcile existing registers/branches before execution; do not change Skydive’s active scope, startup/resume point or scheduled Water Alert Publisher acceptance.
No code, external provider publication, permissions, active schedule, production runtime or business records changed. Acceptance remains pending.


## 29 December 2026 — Water Alert Publisher host-native discovery candidate

**CODED CANDIDATE ONLY — not deployed, not unattended publication acceptance.** Existing timer 16:15 SAST run `a2a0854d-57d0-8333-8b70-9d5d4b1e0124` recorded completed 16:17:55 after approximately 10.24 seconds, no result/chat reference. Authenticated WordPress receipt read at intake showed stale 13:14:21 IN_PROGRESS checkpoint, `last_scheduled_receipt=null`, both independent acceptance flags false. Inline #11398 (Soweto) remains published and canonical; no post was altered during this candidate. Exact latest reviewed main `b8b2641223c590531fb554d3c3a09f43061b5fea`; owner's desktop is offline, no current host checkout or deployment evidence. Existing companion plugin 0.1.0 active, WooCommerce Action Scheduler queue hook present, no MAGOS water collector hook in live cron evidence.

This isolated candidate adds a disabled-by-default Action Scheduler discovery stage inside the existing companion, writing read-back per-provider checkpoints and bounded exact primary-detail captures into the **same** `mg_journal_publisher_receipt_v1.host_collector` subtree. Staggered provider/secondary jobs, constrained TLS/domain requests, explicit failure and incomplete checkpoint carry-forward. The existing scheduled/inline receipts and acceptance are untouched; no source candidate may call the legacy publisher. Source contract tests 8/8 locally, actual PHP fixture/CI/package/deployment/host acceptance pending. Current WPVibe source reads: Tshwane archive exposed official Roodeplaat web:110625, JHB daily archive reachable; Rand Water direct home and media returned HTTP 526 (source unavailable, no inference of no alerts). Existing V4 source facts, exact product/media/SEO/public QA, post status and social authority remain mandatory. Next: candidate CI, controlled test of the host job on the existing ledger, complete factual verification + V4 transactional publishing and dashboard-visible outcome, then and only then replace the unreliable ChatGPT timer. No Skydive startup/resume point, MAGOS runtime, ecommerce or other WordPress settings modified.


### 30 December 2026 — controlled host collector smoke and coordinated ledger candidate

**Live discovery smoke PASS, recurring operation gated.** Owner-approved immutable candidate 68a9803a52dda88955a05d6e29370a01fd53858f (PHP blob c0d7010e54d31a1ac234f47038e021ae83b3f2f9) deployed into the existing WordPress companion with private rollback and unchanged CSS; four CI checks passed. Host PHP 8.5.14, DOM/Action Scheduler and loader checks PASS. Scoped Action Scheduler callbacks 64250–64253 completed at 10:38:25–27 SAST; 12 routes attempted and all four durable host receipts read back. Tshwane 110625 official body captured; JHB unparsed; Rand Water home/media cURL 60 TLS chain failure; eNCA 404/EWN secondary signal. Receipt and known records preserved exactly, no posts or socials changed, both scheduled acceptance flags remain false. Recurring jobs canceled and feature flag remains off after smoke; original timer resumed. See [PR #164 evidence](https://github.com/jacquesmit/myriad-green/pull/164#issuecomment-8215286177).

**NEW CODE CANDIDATE — not deployed:** shared short MySQL advisory lock (read-only SELECT, no mutating SQL) serializes host receipt merges with a narrowly scoped administrator-authenticated `GET/POST /mgos/v1/water-alert-ledger` route. GET returns publisher-only fields and content revision; POST takes `mode`, `expected_revision`, and `patch` (allowed fields only), verifies revision, immutable known keys, inline/scheduled separation, writes the same nonautoload option, and returns readback. Host fields never enter publisher patches; host progress does not invalidate the publisher revision. While collector enabled, uncoordinated option replacement fails closed; disable collector to restore legacy WP-CLI option-write route. No new CMS, database, source authority or publication endpoint; never bypass V4 editorial/public acceptance. Test collision, stale revision, auth, preservation, exact key checks, blocked direct write and independent deployed queue. Update existing timer's receipt write path only after exact candidate CI and live API validation, preserve authenticated option get/receipt readback and publication protections; enable recurring jobs only after this change and verified rollback. No scheduler acceptance inferred from operator smoke. Preserve Skydive and ecommerce boundaries.
