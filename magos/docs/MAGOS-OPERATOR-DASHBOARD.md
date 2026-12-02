# MAGOS Operations Command Centre

## 26 November 2026 — verified production release e563f39
Owner supplied exact HostAfrica Terminal output: production checkout and running worker SHA e563f3918291f1130a89785d17d47ca281813dd6, 667/667 isolated host regression tests PASS, zero failures/cancellations/skips/todos, duration 142296.276699 ms; backup integrity PASS at ~/.magos-release-backups/20261126-184808, regression log ~/magos-release-test.ZamDno/regression.log, rollback 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5, receipt ~/.magos-release-evidence/20261126T164946Z-deployment. Credential handoff and deployment identity PASS. All 13 authenticated release preflight checks PASS: host SHA, tracked cleanliness, health, readiness, running worker SHA, audit source, workflow catalog, canonical coverage, operator shell, browser assets, deployment identity, auth isolation, canonical records. ready:true; 129 core records; 23 capabilities (0 PASS,19 PARTIAL,4 FAIL); site_complete:false; production_business_acceptance_verified:false; write_side_effects:false. STATE=DEPLOYED_AND_READ_ONLY_PREFLIGHT_PASS; BUSINESS_GOLDEN_PATH=NOT_YET_VERIFIED. PR121 and PR122 commercial/job delivery workspaces and separately governed job/PO draft controls deployed. PR122 exact head e4a4c92d20b40b92f493598f88f7d95a3353851d passed CI runs 45861116087,45861116091,45861116000. Browser interaction and controlled real-store business acceptance remain pending; do not claim operation success from deployment. Supersedes previous release and pending deployment descriptions. Next: controlled canonical lead acceptance, individual browser checks, qualification/quotation construction and governed execution; retain independent authorization. No production business records changed.


> **26 November 2026 parity receipt:** PR #114 merged at 21031d4c0db6411da80e2f63bdbc7ce6c8b2aecd, three CI workflows passed; refresh consistency and stale deployment response guards integrated. PR #108 integrated OAuth/session code; live configuration and browser acceptance pending. Existing operator token login and live data reported by owner; newer runtime deployment not verified. See [MAGOS-CURRENT.md](MAGOS-CURRENT.md).

> **25 November 2026 live status:** deployed release `b5e73575e092ef6abf39842e3ffb9ff44a45084e`, 647/647 host regression tests and 13/13 read-only production preflight checks PASS. Operator shell/assets, deployment identity, auth isolation, canonical coverage and 129 core records verified. Existing operator page is not an undeployed candidate. Detailed record-by-record UX and business workflow acceptance remain separate. See [MAGOS-CURRENT.md](MAGOS-CURRENT.md).

The existing production page is https://runtime.myriadgreen.co.za/operator.
It uses the same cPanel Node.js application and does not maintain another data store.

| View | Existing authority |
| --- | --- |
| Lead intake and clients | CRM Intake_Queue and CRM_Master |
| Quotes and acceptance review | Commercial Quotes and existing job-activation inspection |
| Jobs, dispatch and work proof | CRM Jobs_Opportunities and Bookings, plus Commercial Job Execution |
| Finance | Commercial Payment Control and Payment_Allocations |
| Procurement and suppliers | Commercial Procurement and Supplier Master Suppliers |
| Exceptions | Global Audit Sync_Exceptions |
| Other registers | Supplier pricing, SEO, publishing and governance open in their existing workbooks |

Payment proof is shown separately from cleared allocation evidence. An ambiguous
canonical ID requires review and is excluded from trusted counts. A failed
source read appears as unavailable. Every successful read shows its check time.

## Deployment and acceptance

Use the [cPanel deployment runbook](CPANEL-PASSENGER-DEPLOY.md) and keep the
existing application root and startup file. Add a new, independent
`MAGOS_OPERATOR_READ_TOKEN` to the existing application's private settings.
Use it at /operator. Keep the general runtime token on the runtime.

1. Deploy the tested dashboard commit and restart the existing app.
2. Open /operator and confirm that the page and its same-origin CSS/JS load.
   Verify the dashboard API denies an unauthenticated read.
3. Load operations with the dedicated credential. Reconcile one live record
   each from leads, quotes, jobs, bookings, finance, procurement, suppliers,
   work proof and exceptions. Record the exact IDs and source links in the
   existing Audit_Tests register. If a source is partial, record the blocker.
4. Check a finance record with both proof and an allocation. Verify the cleared
   amount against the canonical allocation. Confirm Lock removes the loaded
   data and Refresh updates the read time.
5. Record the dashboard read gate separately from business workflow acceptance.
   Quote release, bookings, bank clearance, job creation, procurement and
   publishing still require their existing governed workflows and live read-back.

The snapshot API and existing governed writer interfaces retain their own
authentication and release evidence. The dashboard itself is read-only.


## Owner direction — dashboard integration and whole-business execution, 25 November 2026
The dashboard is the existing business command centre over the Node.js runtime, not a duplicate execution engine or authority store. Preserve its read-only operator authentication; any future approve/execute action must use separately authorized governed routes and explicit evidence. Reconcile existing UI/source contracts before changes. Show deployed SHA, last verified release and freshness, actual workflow outcomes, source/record links, approvals, failures, exceptions and next actions; distinguish historical receipts from live health. Present runtime acceptance separately from business capability acceptance (22 assessed: 0 PASS, 18 PARTIAL, 4 FAIL at last snapshot; not a completion percentage). Do not hardcode old counts as live.

### Content & Growth module requirements — proposed, NOT implemented
Expose existing Water Alert Publisher run evidence: official source identity/date, verification basis and independent factual check, lifecycle, post ID/URL, create/update/duplicate/no-op result, public/schema/sitemap verification, exceptions and retry status, next scheduled run when known, last successful run and pending review. Derive from existing verified receipts/workflow sources; inspect persistent run evidence before choosing storage, no parallel ledger. Pilot post 10622 and exact replay PASS; unattended schedule, factual source check, targeted sitemap invalidation and legitimate revision acceptance pending. Separate public journal reader-facing copy and UX/UI enhancements from internal dashboard work.

### Reusable execution pattern and rollout
Detect → verify → decide → execute → read back → record → deduplicate; each integration uses canonical ownership, stable event identity, safe failure reporting and explicit authority. Reuse across CRM intake and follow-up, quotes/versioned signature, cleared bank evidence, job readiness/scheduling, procurement/supplier costs/stock, field closeout/job margins, invoices/reconciliation, reviews/warranty/maintenance, approved job evidence case studies, SEO/GBP publishing, ecommerce order/fulfilment. These are opportunities or existing partial capabilities, not validated production claims. Priorities: finish unattended publisher, reconcile dashboard evidence, complete reviewed quote acceptance and independent financial clearance, then governed procurement and full business golden path; modern dashboard UX follows accurate data contracts. No new agent proliferation, no duplicated system, no invented completion percentage. On each change update CURRENT, STATUS, affected register and Control Hub evidence.


## P0 owner-approved dashboard human authentication — 25 November 2026
**Status: DOCUMENTED / APPROVED FOR IMPLEMENTATION; not implemented or deployed.** Owner confirmed that daily dashboard use must not require cPanel, JSON files, or manually copying operator access tokens. Implement a conventional mobile-friendly sign-in with secure server-side sessions, logout, owner access, future employee role-based permissions and MFA. Prefer a maintained identity provider/library over custom password cryptography; assess existing identity/configuration first, and document provider selection and account recovery before deployment. Preserve the existing dedicated operator token as a protected transitional machine/read-only compatibility mechanism, not a browser-visible credential or human password; never embed runtime/publisher credentials in HTML, JS, URLs, logs, or client storage. Protect read endpoints by authenticated owner/session authority, deny by default, preserve existing machine API authentication and separately governed write routes. Use Secure/HttpOnly/SameSite cookies, session rotation/expiry/revocation, CSRF protections for state-changing authentication endpoints, rate limits, no credential logging, and audit successful/failed sign-ins without secrets. No public self-registration; no privilege expansion or employee access before role tests. Acceptance: mobile and desktop login, invalid/expired/revoked session denial, MFA enrollment/recovery, logout and Lock clear loaded data, unauthenticated API denial, existing operator compatibility and runtime/publisher regression tests PASS; deploy via existing tested release process with rollback and verify actual production sign-in. Do not require the owner to rotate existing credentials or repeat prior release checks absent a changed release. Keep Water Alert Publisher outstanding gates independent; no production change made by this documentation update.


## 26 November 2026 — consolidated release candidate
Combined PR #105 (owner OAuth/session controls), #106 (bounded sitemap verification), and #107 (whole-system dashboard inventories) from exact previously tested heads 80ae47f8788cae0a07ccd6e95bca591c7c291339, a624328094afdfa2eafcfb1db90b4d41c2b708fc, b60f1e48c926ae1b076b9bef73dab7eef5eb0911. Non-overlapping code copied only after base blob equality; operator.js combined navigation with authorized() session/token checks. Preserve existing main documentation. Individual CI receipts do not certify integrated release. Pending integrated exact-head CI, deployment, OAuth configuration and authenticated UI readback. Water source factual corroboration remains TO_CONFIRM; no claim of independent corroboration, no unattended publication activation. Targeted cache invalidation and genuine same-source update remain pending. Dashboard reads register labels, not live business acceptance. Existing deployed release unchanged; CORE-003 controlled canonical business write/readback/replay remains next core acceptance. No duplicate scheduler, no new authority or credentials.

## 26 November 2026 — Owner-directed operational workspaces and one-click actions (requirements; not implemented)
The operator Command Centre must evolve from a read-only register viewer into an actionable business workspace without duplicating canonical records or execution engines. Owner observed duplicate ID in inbound enquiries and inability to resolve it within the dashboard. Exact ID/rows not supplied; no live data correction authorized by this specification.

- Promote supplier pricing, SEO/marketing, reviews/Google Business Profile, governance and systems out of generic Other Registers into dedicated functional workspaces, backed by existing canonical sources. Retain direct source links for audit, not as the default way to work.
- Inbound CRM and inbound enquiries: distinguish Refresh displayed records from Check new enquiries. Reuse one shared ingestion orchestration with channel selection (email/Gmail, WhatsApp, Facebook, website/Fluent Forms, other configured channels), per-channel freshness, success/failure, newly found/duplicate/review counts and evidence. Never claim a channel checked if disconnected, permission denied or unsupported. Reuse existing daily intake schedule and lead-ingress processor; preserve origin, immutable provider IDs and incremental checkpoints. Inbound enquiries is the qualification queue; inbound CRM is customer relationship workspace; do not double-ingest.
- Scraper/outbound prospects: one-click Find new prospects, configurable daily target default 50 unique qualified business prospects, area/service/industry filters, preview and review queue, source attribution, deduplication against inbound and outbound canonical identities, partial results and safe retry. Do not fabricate results or guarantee target; respect source permissions, terms, privacy and contact/opt-out controls. Discovery is not consent to contact; no automatic bulk messaging or conversion to inbound enquiries. Reconcile existing scraper assets outside runtime before building an adapter.
- Suppliers: one-click Verify supplier (individual or selected batch) against configured authoritative sources, show identity, contact and payment-detail discrepancies separately, timestamp and evidence; verified identity does not certify bank details, price or stock. Never silently change supplier payment details. Supplier pricing: searchable product/supplier views, refresh from supported sources, compare timestamped verified price/availability, flag stale data and review; preserve procurement approval.
- Duplicate ID resolution: search exact ID, display every matching row in a side-by-side in-dashboard inspection, source pointers, stable row identity, conflicting fields, linked objects and audit history; distinguish duplicate physical rows from two different people sharing an ID. Read-only inspection first; proposed merge/rekey/keep separate with dependency impact and dry-run, explicit authorized approval and governed transaction writer/readback/replay for any change. Preserve original source evidence and history; do not delete rows based on matching ID alone. Never grant mutation authority to operator read token.
- Shared action pattern: server-side authorization, scoped action, validation, preview/approval where consequential, idempotency, bounded execution, status/progress, result evidence, partial/failure state and retry, refreshed affected views. No secrets in browser. Existing read-only inspection endpoints and governed writer routes are reused; new actions must independently pass auth, positive/negative, duplicate/concurrency and live acceptance. Keep existing working dashboard and commercial lifecycle development.
Implementation order: duplicate inspection and dedicated workspaces; inbound channel refresh/check orchestration; prospect discovery; supplier verification/pricing; growth/governance workspaces. Backend integration, frontend affordances, browser acceptance and deployment independently tracked. Existing commercial PR #116 remains separate. No new automation or business mutations performed by this requirements change.

### Operational action catalogue — expanded owner direction, 26 November 2026
Every department requires inspect, execute, verify, correct and improve actions, with single-record, selected-batch and department-wide scope where appropriate. Provide searchable/grouped actions, primary daily actions, configurable inputs, preview, authorization, execution status, evidence, exceptions, retry and post-action verification. Do not expose inert buttons as live. Discover existing executable workflows and provider contracts before implementing; classify each action as registered-only, implemented, tested, deployed or blocked. Use one shared action contract and existing audit/authority mechanisms, not new duplicate registers.
Candidate action families (requirements, not claims of implemented provider support):
- Inbound/CRM: check channels, refresh, qualify, assign, inspect provenance, resolve duplicates, follow-up, convert, verify handoff.
- Prospects: search by area/industry/service, discover target count, deduplicate, enrich/verify business contacts, review eligibility and opt-outs, queue approved outreach, reconcile replies and conversion.
- Suppliers/pricing: verify identity, compare product matches, inspect price/stock freshness, request updated quotes, ingest replies, compare landed cost and margin, review discrepancies.
- Quotes/finance: inspect scope and lines, calculate margin, preview issue/revision, verify signed acceptance, check deposit/allocations, reconcile outstanding balances, investigate mismatches.
- Procurement/jobs/scheduling: check material readiness, compare suppliers, preview purchase, verify receipt, inspect job release gates, check crew/calendar, propose schedule, track execution, reconcile actuals, closeout/aftercare.
- SEO/website: technical crawl, indexing, sitemap, links, redirects, canonicals, mobile performance, schema, metadata, content/locations, internal links, search visibility and AI discovery; connect actual verified data sources, no invented rankings or AI visibility metrics.
- Marketing/GBP: reviews, profile health, local visibility, publishing, attribution, advertising spend and qualified lead conversion; independent verification and approval before public edits or spending changes.
- Governance/people/systems: health, source freshness, exceptions, permissions, deployment parity, recovery, restricted employee onboarding; enforce role boundaries.
Action acceptance: prove input validation, source/provider access, expected result, failure/partial result, duplicate/retry handling, authorization, evidence readback and UI feedback; safe reads may be one click, consequential mutations require existing governed authorization and preview as applicable. No automatic bulk messaging or unapproved public/financial mutations. Prioritize usable actions over decorative buttons; reuse existing integrations and do not stop commercial lifecycle work.

### First action implementation candidate
Read-only exact duplicate ID inspection for inbound enquiries, CRM clients and jobs through fixed action route; bounded projected fields and match count, conflicts, source and timestamp. No row correction, stable physical row identity or provider execution yet. CI and browser acceptance pending.

## 26 November 2026 — production receipt and commercial workspace candidate
Owner supplied cPanel Terminal receipt for exact release 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5: 663/663 sequential host tests PASS, zero failures/cancelled/skipped, Node 20.20.2, backup gzip integrity PASS, rollback b5e73575e092ef6abf39842e3ffb9ff44a45084e. Node-to-Bash private credential handoff via child_process.spawnSync resolved deployment blocker without exposing secrets. Terminal final STATE=DEPLOYED_AND_READ_ONLY_PREFLIGHT_PASS, 129 core records, 23 capabilities (0 PASS, 19 PARTIAL, 4 FAIL), no write side effects; BUSINESS_GOLDEN_PATH=NOT_YET_VERIFIED. Full raw preflight check list not supplied. New candidate adds automatic quote-to-job evidence workspace with existing activation/deposit endpoints, exact linked opportunity/client/payment navigation and clear separation of recorded deposit evidence from independent settlement. Read-only; existing separately authorized quote acceptance retained. CI/browser acceptance and deployment of new workspace pending; no new business writes or authorization escalation.


## 26 November 2026 — governed job creation workspace extension
PR121 initial head cda4d2d3419ef19edc39587658f8b4df4aa9c0e0 passed all three reported CI workflows. Candidate extends quotation workspace with exact job/source event inputs, separately authorized dry-run, input-bound preview, explicit confirmation, existing governed create-job endpoint, verified commit/replay feedback and timeout reconciliation warning. No browser token persistence; operator read permission remains insufficient for writes. Existing provider signature/bank authority and canonical writer unchanged. Browser execution, live provider configuration and controlled golden transaction pending. No production business mutations.


## 26 November 2026 — job delivery workspace and procurement draft candidate
PR121 merged at a0cf52cea2480111e8711ea8ada07e8753553341 after exact head e187c7b8afcdfa2ca7503a4301bb876467c57dec three CI PASS (45857942348, 45857942315, 45857942311). New candidate integrates delivery lifecycle, procurement/scheduling readiness, field proof/cost and closure/aftercare into existing job detail; bounded sequential reads, exact identity and side-effect checks, independent partial-result display. Existing actual-cost capture and verification retained. Adds job-linked internal purchase order draft preview/commit using existing governed route with input-bound preview, separate token, explicit confirmation and uncertain-result reconciliation. Closes missing operator/ingress token isolation in procurement-draft route. No supplier order dispatch or payment release. Canonical job-link authority and independent approval still need verification; no actual booking, final closure or customer outreach authorized. Source-contract tests added; exact CI, browser and production acceptance pending. Production remains owner-reported 4aabc1f1a3c123870f6b19c007b7b502dfaa25a5. No production business writes.


## 26 November 2026 — PR122 regression repair
Initial PR122 CI failed three legacy operator-page source assertions referencing replaced individual buttons (runtime job 140044002376 and document job 140044003762); evolving status passed. Updated assertions to require integrated workspace and closure endpoint with preserved independent authorization warnings. Added explicit independent bank/actual completion warning to visible delivery stage and exact closeout schema validation. No test removals; old button labels superseded by functional workspace. Exact new CI and browser acceptance pending. Production unchanged.



## 26 November 2026 — quote record contextual controls candidate

Quotations now display the commercial evidence inspector for all readable states, but hide actual acceptance and job-release controls if the record is ARCHIVED, DRAFT, DECLINED, EXPIRED, CANCELLED, SUPERSEDED, VOID or UNKNOWN. ACTIVE/unlinked shows independent acceptance preview/action only; ACCEPTED/unlinked shows governed job creation preview/action only; a record with a known job pointer exposes **Open linked job** only where the existing jobs projection uniquely proves the same opportunity and job ID. Ambiguous references show a specific reconciliation warning. The backend remains the authoritative decision point for all consequential operations. Source-only feature branch `codex/magos-quote-context-controls-20261126`; CI, live deploy and browser UAT remain separate.


## 2 December 2026 — CRM duplicate merge experience (owner requirement)
Use a Samsung Contacts-style **Find duplicates → Compare → Merge** workflow in the existing CRM and attention queue, not a new ledger. Separate exact duplicate canonical IDs (quarantine and repair) from different canonical IDs suspected to describe the same person. Generate candidate groups with normalized exact phone/email and canonical evidence; fuzzy name/address similarity can suggest review only. Shared household or business contact details are not proof of one person. Keep separate properties, jobs and contact roles where appropriate.

Show the recommended surviving CRM ID, reasons, conflicting field choices, original source links, and counts/links for affected quotes, invoices, jobs, opportunities and other verified references. Provide Keep separate / Review / Preview merge. A merge preview must be read-only, bind explicit field selections to current source versions, and fail closed on unknown or ambiguous relationships. One approval action may execute only through the existing governed transaction writer after independent authorization and live schema/ownership verification. Preserve original IDs as durable redirects/aliases only using an approved existing canonical schema or separately reviewed migration; never delete history, rewrite issued financial documents, infer bank authority or use sheet row positions as write identities. Preserve provenance, immutable provider IDs, evidence, audit receipts and replay behavior. Require partial-write recovery, stale-preview rejection and independent readback before marking merged. No bulk merge by default.

Implementation status: requirement documented; targeted inspector candidate exists; cross-ID candidate discovery, merge preview, authorized writer integration, recovery/reversal, exact-head CI, browser QA and deployment are pending. Use High thinking effort for engineering and identity conflicts; deterministic rules own identity and mutations, AI may explain or propose but cannot authorize a merge.
