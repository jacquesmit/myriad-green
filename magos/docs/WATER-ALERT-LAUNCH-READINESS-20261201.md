# Water Alert launch readiness — 2026-12-01

Status: PARTIAL. PR #127 is draft, unmerged, based on the production-gates branch, not main. Historical CI runs 45968629825 and 45968927731 were reported passing; revalidate at release HEAD. No production activation inferred.

## P0 autonomous workflow
- [ ] Retrieve fresh official Tshwane, Johannesburg Water and Rand Water notices using allowlisted official endpoints; bounded retries with backoff, alternate official REST/archive/social sources; preserve TLS and provenance. Secondary reports are discovery only.
- [ ] Classify active/upcoming/restored/historical/unknown using source dates and explicit evidence; never infer restoration from silence.
- [ ] Persist event identity and revision; repeated notice creates no duplicate; restoration updates existing event.
- [ ] Publish verified events automatically through existing WordPress integration; verify public HTTP response, content, canonical, schema and sitemap; retry idempotently on partial failure.
- [ ] Distinguish successful empty retrieval from failed retrieval. Record source freshness, attempts and exceptions; alert operator only after recovery exhausted or evidence conflicts. No routine manual approval for verified notices.
- [ ] Test two official notices per provider where available, retry exhaustion, invalid TLS, duplicate replay, restoration, publication failure and recovery. Require end-to-end staging evidence before release.

## P1 interfaces and calculator
- [ ] Public Journal alert layout: responsive resident-first hero, affected areas, source and update timestamp, accessible status and service links.
- [ ] MAGOS command centre: real source health, event states, exceptions, publication evidence; no fabricated metrics; preserve auth and existing workflows.
- [ ] Calculator page 10704: reported published/redesigned; verify public browser interaction, single H1, mobile layout, official tariff effective dates and boundary calculations; link from homepage and relevant service pages. Record live publication inventory and URLs.

## P0 release
- [ ] Reconcile PR #127 with production-gates branch and main through existing review process; run regression suite at exact release SHA.
- [ ] Operator host inspection (read-only):
```bash
cd /home/myriaauq/repositories/myriad-green || exit 1
bash magos/scripts/hostafrica-release.sh inspect
```
- [ ] Verify backup, certificate configuration, approved release SHA and rollback receipt using existing runbook. Deploy only after gates pass; authenticated host access required.
- [ ] Verify production health, scheduled execution, fresh source retrieval and publication QA; replay without duplicates. No production-ready claim until evidence recorded.

## Evidence discipline
Each gate records commit SHA, test run, environment, timestamp and outcome. Separate documented, implemented, tested, deployed and verified. ChatGPT can assist repository changes, tests, documentation and WordPress QA; operator handles unavailable authenticated host access. Do not bypass TLS, auth or release safeguards.


## 1 December — persistence and canonical checkpoint
- Canonical HTML verification implemented in `0c7b55eefcf27cc16d956275dafef3df1f210be0`; regression PASS in run 46715695454 (overall 16/17, FAIL).
- AuditLedger adapter added in `fd0bab5c6e0e6e01f0fd24289dd733f596ad91a2`; tests added in `169fe78c9eb57f82c596c784ef87a7afca4a2fdd`. Storage test failed before execution because googleapis was absent in isolated CI.
- Correction `26dcc1f6c64d96991076abf97eb940ebb8a20ec4` defers real ledger loading and uses Linux flock on a retained file descriptor. Crash release and concurrent worker behavior require acceptance tests. Never delete active lock files. All runtime workers must share the same private local lock directory (MAGOS_WATER_ALERT_LOCK_DIR, mode 0700); confirm flock availability and filesystem semantics on HostAfrica before activation. No new database.
- Pending: exact-head CI, actual worker crash/restart test, authenticated ledger read/write/replay, runtime wiring, provider fallbacks, scheduler and production acceptance. No production deployment or new public notices in this step.


## Municipal PDF evidence and autonomous operation
- Canonical destination created under existing MAGOS APIs & External Integrations: MAGOS Water Intelligence — Municipal Source Evidence (https://drive.google.com/drive/folders/1tFNB3Uh8p1YZZmCkzn9Yub1XIMjkdAt5). Set MAGOS_WATER_ALERT_EVIDENCE_FOLDER_ID to this verified folder ID in the runtime; never default to arbitrary root or customer intake.
- Original PDF bytes must be retained with source URL, provider and SHA-256; verify Drive parent and content hash on readback; deduplicate by provider/source/hash and register in existing Document_State_Register. Extraction alone grants no publication authority. Use Sync_Exceptions for unresolved failures.
- Autonomous objective: scheduled discover → retrieve → archive → extract → independently verify → publish → read back → record/retry. Routine verified notices must not need owner intervention; unknown/ambiguous evidence fails closed. Folder creation does not establish runtime service-account write access or actual PDF filing. Archive/register adapters, tests, scheduling and live deployment pending.


## Owner-confirmed programme objective — 1 December 2026
MAGOS is the complete production-ready operating system for Myriad Green, not a collection of disconnected automations. Finish Water Alert Phase 1 first; then make autonomous MAGOS the primary engineering programme. Every subsystem must independently execute its authorized lifecycle while sharing governed orchestration, canonical records, identity, audit, scheduling, retries, recovery, monitoring and exception handling. Reuse the existing governed runtime and transaction writer; no parallel control plane or database by default. Inventory every subsystem and its dependencies, including CRM, lead intake, commercial, quotes, invoices, procurement, scheduling, field operations, finance, documents, website, marketing, reporting and existing integrations. Autonomy does not override approval boundaries for financial commitments, security, or exceptional decisions. Completion requires exact-release regression, end-to-end business acceptance, restart/replay without duplicate effects, production health and rollback evidence per subsystem and across the whole system. No completion percentage or production-ready status without verified gates. This records owner direction, not implementation or release acceptance.


## Owner-directed dashboard controls
Every autonomous subsystem must expose authorized manual inspection and recovery controls in the existing operator dashboard. Water Alert first: Check sources now (read-only), Inspect evidence (original PDF and audit receipt), Verify publication (read-only), Retry failed event (idempotent governed write), and Pause/resume automatic execution (authorized audited configuration change). Show last run, current state, source freshness, exceptions and actual receipts. Distinguish dry-run checks from writes; require existing authority and explicit confirmation for consequential actions; no bypass of verification or duplicate execution. Buttons must call real protected endpoints, not mock results. Acceptance: authorization, disabled/unavailable states, repeat-click protection, visible result/error and audit readback, mobile/desktop checks. Documented requirement, not implemented.


## System expansion governance — owner direction, 1 December 2026
Default to expanding capabilities and autonomous workflows within existing MAGOS systems rather than proliferating top-level systems. Reconcile the existing canonical system inventory before adding any subsystem; assign each expansion a parent system, unique capability/workflow identity, purpose, dependencies, data authority, triggers, permitted actions, exception handling, dashboard controls and acceptance gates. Reuse shared runtime, scheduling, audit, idempotency, recovery and governance components. Introduce a new top-level system only when a distinct business domain or authority boundary justifies it; document the decision and update the canonical inventory and dependency map. Track proposed, documented, implemented, tested, deployed and production-verified separately. Expansion must not bypass existing gates or displace completion of Water Alert Phase 1. This is an architectural direction, not evidence of implementation or an inventory reconciliation.
