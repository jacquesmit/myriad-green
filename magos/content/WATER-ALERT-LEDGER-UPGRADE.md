# MAGOS audit ledger production-hardening upgrade

Date: 2026-12-01. Status: PLANNED / PARTIAL. Owner requested documentation as a deferred upgrade, not an immediate storage migration. Current integration: PR #131.

## Evidence and limitations
- `magos/adapters/audit-ledger.js` uses Google Sheets `Automation_Run_Log`, canonical key lookup, duplicate detection, bounded transient-error retries and read/update operations. Raw append is deliberately not blindly retried.
- `magos/content/water-alert-event-store.js` uses per-event Linux flock, validates states and verifies durable readback. This is not a database transaction or an independently validated distributed lock.
- Current event records overwrite outcome state; they do not preserve every attempt, including crashes before an event record is created. Event state is not a complete execution timeline.
- Live throughput, recovery, backup restore, access controls and retention have not been independently accepted. Passing CI does not certify these properties.

## Deferred upgrade
1. Define an append-only execution-attempt ledger with unique attempt IDs, event correlation, trigger, UTC timestamps, actor/service identity, outcome, safe error code, and evidence reference. Keep secrets and customer content out of telemetry.
2. Evaluate a transactional MySQL implementation with unique constraints, indexed history queries, atomic state transitions and explicit concurrency semantics; do not assume MySQL is provisioned or approved. Preserve the current event-store contract and Sheets compatibility until migration acceptance.
3. Implement crash recovery/reconciliation, bounded retries and timeouts, stale-run detection, authorization, retention, monitoring and verified backup/restore. Distinguish failure, unknown, skipped and verified outcomes.
4. Use a staged migration with reconciliation, rollback and no uncontrolled dual writes. No production migration or activation without owner review.

## Acceptance gates
- Concurrent requests, duplicate attempts, interrupted writes, ambiguous timeouts, worker restarts, storage outages and recovery tested.
- Every execution attempt retained; no duplicate publication; pause and retry safeguards unchanged.
- Authenticated paginated history, accurate UTC timestamps and safe errors; unavailable storage displayed as UNKNOWN rather than empty history.
- Staging load, access control, backup restoration, reconciliation and rollback validated with evidence; owner approval before production.

## Current release scope
Do not derail dashboard browser preview or existing operational flows with a storage redesign. Any interim read-only history must be explicitly described as recorded event outcomes, not complete attempt history; do not fabricate execution records. Existing publication safety and genuine municipal notice acceptance gates remain mandatory. Production readiness remains PARTIAL until evidence passes. No implementation or migration authorized by this documentation alone.
