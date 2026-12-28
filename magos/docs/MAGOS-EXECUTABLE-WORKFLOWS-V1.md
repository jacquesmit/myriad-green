# MAGOS — Executable Workflow Architecture (V1)
Status: CODE IMPLEMENTED ON FEATURE BRANCH. CI and hosted acceptance must be recorded by SHA before production claims.
Decision: 2026-11-21. Replaces the *naming and build priority* of the speculative AG-001..AG-038 planning hierarchy; does not erase the legacy registers or change their existing business ownership.

## Product decision

MAGOS is a business operating system, not a directory of fictional AI employees.
Use **workflow** or **capability** for executable software. Name each one by what it does, not a numerical AG ID.

The old AG-xxx and JT-xxx catalogue is retained as a provenance crosswalk during migration, not as a blocker for implementing a verified workflow. Never advertise an old playbook as deployed automation. Existing canonical data ownership, payment, quote, procurement and security rules still apply.

## Future architectural objective — MAGOS AI workforce (owner-approved 26 December 2026)

**Status: DOCUMENTED / FUTURE OBJECTIVE / NOT IMPLEMENTED AS A WORKFORCE.** The distinction below clarifies business-facing roles without reversing the executable-workflow-first decision. It does not authorize a new agent catalogue, a runtime rewrite, changes to Skydive's active execution queue/startup/resume point, or production activity.

| Layer | Meaning | Responsibility |
| --- | --- | --- |
| MAGOS OS | Existing business operating system and governance layer | Canonical business data, policy, permissions, execution, lifecycle, audit, oversight |
| AI manager | Persistent digital coordination role | Prioritize authorized work, manage exceptions, monitor outcomes and escalate to human owners; never self-approve |
| AI employee | Persistent digital operational role, not a legal employee or separate runtime | Own a defined business responsibility, work queue, approved capabilities, role-scoped context, service levels, KPIs and reporting |
| AI agent | Bounded specialist reasoning or execution component | Perform an assigned task within approved scope; delegate deterministic work to named workflows |
| Workflow / capability | Executable business operation or deterministic automation | Carry out a concrete outcome using the existing governed processor, transaction writer and canonical source where applicable |

A role can use one or multiple agents and workflows; an agent or workflow can serve multiple roles under least-privilege authority. Not every workflow requires AI. A role's title, prompt, model output or KPI never grants write authority. Use existing business ownership, role permissions, schedules, review/exception queues and receipts; do not create duplicate CRM, audit, task, finance or memory stores. Keep AG/JT identifiers as the existing governed compatibility/provenance crosswalk; reconcile them against the canonical allocation matrix before mapping any role. Do not create new numerical agents merely to represent business titles.

### Illustrative role mapping (not an inventory or implementation claim)

- Sales employee/manager: lead intake, qualification, quote preparation and follow-up.
- Finance employee/manager: invoice preparation, payment evidence, reconciliation and collections follow-up; independent settlement/issue/payment controls remain intact.
- Operations employee/manager: job readiness, scheduling, procurement and delivery follow-up.
- Marketing employee/manager: SEO, content, campaign analysis and governed outreach.
- Infrastructure intelligence employee: source research, verification, water-alert publication workflow, journal and performance reporting. The water-alert publisher alone is a specialist capability, not proof of a complete AI employee.

### Future design and acceptance contract

Each proposed role must map to existing system/domain owners and canonical records, with explicit inputs, outputs, triggers, workflow IDs, task ownership, permitted tools/data scopes, tenant and jurisdiction isolation, bounded autonomy and cost, measurable KPIs, durable task state, human escalation, independent QA and approval, evidence receipts, idempotency/readback, bounded retry, recovery and disable/kill controls. Store only necessary role context in authorized existing sources; enforce cross-tenant isolation, retention, privacy and outbound information rules. Role-level autonomy is earned capability by capability: read-only or draft assistance first, independently approved execution next, bounded unattended execution only after specific risk controls and live acceptance. No self-authorization, approval bypass, unsupported completion claims or unbounded autonomous spending.

Before scheduling implementation, reconcile the existing repositories (myriad-green, myriad-green-v3, myriad-green-ecommerce, magos-p0-checkpoint-20261223), branches, PRs, runtime, canonical Drive agent allocation/constitution/authority and Global Audit & Remediation Register, including existing system/domain/task inventory. Identify reuse and genuine gaps, obtain owner prioritization, and attach any approved work to existing backlog identifiers without duplication. Preserve the currently approved Skydive task sequence and resume point. Do not change ecommerce or Markwise.

Long-term product option: a multi-tenant MAGOS OS with subscription packages for the full operating system, departments, digital employee roles and specialist capabilities; common governance and tenant-specific policy/configuration rather than separate systems. This is a future commercialization objective, not a verified SaaS feature, legal employment model, pricing plan or market-readiness claim. Revenue and operating-cost assumptions require validation.

**Acceptance:** documentation is not runtime implementation. A role becomes operational only when each claimed capability has exact-SHA test evidence, authorized hosted execution where applicable, canonical readback, same-key replay/recovery, tenant/permission and escalation checks, and monitored role outcomes. Retain independent approval gates and existing release requirements. Report DOCUMENTED, IMPLEMENTED, DEPLOYED and VALIDATED separately. No new runtime, production release, client transaction, role activation or queue change is authorized by this entry.

## 28 December 2026 — operating procedures and integration inventory

Owner-directed future work: [business procedures and integration inventory](MAGOS-BUSINESS-PROCEDURES-AND-INTEGRATIONS.md), including the full-meaning-first abbreviation rule, first enquiry-to-quotation procedure, existing interchangeable-adapter direction and a proposed Model Context Protocol (MCP) interface. Reconcile and implement actual gaps through existing governed workflows only after staging and approved prioritization. This is documentation, not a new runtime, proof of implementation or change to Skydive’s active scope, queue or resume point.

## Executable capabilities on this branch

| Workflow ID | Human name | Existing processor reused | Initial implementation |
| --- | --- | --- | --- |
| `lead-intake` | Lead Intake | `LEAD_SUBMITTED` | Executable via governed event runner |
| `supplier-inbox` | Supplier Inbox | `SUPPLIER_EMAIL_RECEIVED` | Executable via governed event runner |
| `payment-evidence` | Payment Evidence | `PAYMENT_OBSERVED` | Executable via governed event runner |
| `supplier-pricing` | Supplier Pricing | `SUPPLIER_PRICE_OBSERVED` | Executable via governed event runner |
| `document-intake` | Document Intake | `DOCUMENT_RECEIVED` | Executable via governed event runner |
| `document-filing` | Document Filing | `DOCUMENT_FILED` | Executable via governed event runner |

These are operationally meaningful API routes, **not** autonomous LLM workers. A workflow's business result can be `REVIEW_REQUIRED`, `REJECTED`, `RETRY_REQUIRED`, etc.; a workflow endpoint existing is not proof of successful business mutation.

### Water intelligence candidate

`water-alert-publisher` is now a first-class MAGOS content-intelligence module, but it is **not yet registered as an executable write workflow** in `GET /v1/workflows`.

The authenticated `POST /v1/content/water-alert/plan` endpoint is read-only. It verifies municipal-source provenance, deduplicates by immutable source event, classifies alert lifecycle and prepares exact area/service/product links plus SEO/AEO/GEO metadata. See [MAGOS Water Intelligence & Alert Publisher V1](MAGOS-WATER-ALERT-PUBLISHER-V1.md).

Do not add it to the governed write catalogue until the WordPress publisher adapter has independent authentication, canonical post lookup, create/update read-back, same-key replay, sitemap verification and rollback evidence.

## Runtime

- `GET /v1/workflows` — bearer-authenticated catalogue.
- `POST /v1/workflows/run` — bearer-authenticated workflow execution. Input: `{ "workflow_id": "lead-intake", "envelope": <existing MAGOS EventEnvelope V1> }`.
- The runtime verifies workflow/event-type binding, event schema, presence of source evidence and **source-derived immutable event ID/idempotency key**.
- No user-provided claim `approved`, named agent, price or state can directly authorize the transaction writer.
- WorkflowRunner calls the existing `GovernedProcessorRegistry.run(envelope)`. The existing event processors, P3 transaction writer, authoritative Sheets, review and retry paths decide the result.
- No new database, queue, account hierarchy, transaction writer, or automatic schedule is created.

The existing `/v1/events/run` remains available for compatibility. The earlier `/v1/agents/plan` and `/v1/agents/authority` are **legacy research endpoints** and should not be an operational dependency. Retire or isolate these after controlled client inventory; do not force 38 agents into the execution layer.

## Build-first roadmap: actual blockers, not documentation counts

1. **Merge current approved runtime baseline first.** Reconcile main against unmerged Release 0/dashboard recovery work. Do not overwrite currently live hotfixes or assume a branch is deployed.
2. **Verify release in hosted runtime.** Capture full SHA, authenticated endpoint, provider scopes and deployed worker evidence; record the CI and host result in MAGOS status.
3. **Run first real golden event.** Choose one controlled non-customer test lead, preserve immutable provider identity, confirm canonical CRM write/readback, audit receipt and same-key duplicate replay. Record the exception if blocked.
4. **Fix precisely the first failing seam** (provider ingress, auth, exact matching, writer schema, readback or stale-event recovery) rather than creating more agents.
5. Repeat for supplier-mail, documents and payments, respecting finance clearance and all human release gates.
6. Only after the domain operations consistently execute: add a durable task scheduler, operator action list and role-specific AI assistance. The existing `Sync_Exceptions` and `Automation_Run_Log` remain the single audit surfaces.

## Naming conventions

- Human-facing title: `Lead Intake` (noun + action or short functional area).
- Stable code ID: `lead-intake` (lowercase kebab-case).
- Event type: existing `LEAD_SUBMITTED` (UPPER_SNAKE_CASE).
- Source record and provider event IDs: retain canonical identity (never client names).
- Legacy role crosswalk: `AG-002` (only documentation/migration).
- One task capability per end-to-end outcome; multiple internal steps do not automatically become new agents.

## Truthmode

IMPLEMENTED: named workflow catalog, validation, runtime endpoint and delegation to existing governed runner.
VALIDATED: only after CI passes on exact SHA (and not equivalent to production validation).
PENDING: hosted verification, live data readback, branch integration, first golden transaction, retry/concurrency evidence and independent release signoff.
NOT COMPLETE: autonomous 38-agent system. It is neither the goal nor a reason to delay the six concrete workflows above.

## Source controls

- [MAGOS runtime evolution directive](https://docs.google.com/document/d/1F4oij4hil7telCn9wM5BgPDoGIfzYxIc1jv-700PsM0/edit)
- [Current agent allocation workbook — historical governance crosswalk](https://docs.google.com/spreadsheets/d/1FKj-iudwat5bbFIrplgg237-ABPRq3ijQulf-LbSuBs/edit)
- [Global Audit and authoritative Data Ownership](https://docs.google.com/spreadsheets/d/1Y4iP2mVCIph8MrIL51mo-KpzgUkZbWW7ZUIlkH8lOTw/edit)
- [MGOS Control Hub](https://docs.google.com/spreadsheets/d/1lxFrUEGeEojkxbpQiVfj1AxuB5C1ayaTzAT8rkaTObo/edit)
- [Release 0 status branch](https://github.com/jacquesmit/myriad-green/blob/codex/magos-status-reconciliation-20261119/magos/docs/MAGOS-STATUS.md)

Do not merge the planned concept of 38 agents with the actual number of executable capabilities. Build and verify services first.
