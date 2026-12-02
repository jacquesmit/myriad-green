# MAGOS Global AI Thinking-Effort Policy — V1

Decision: 2026-12-02 (SAST). Scope: every MAGOS AI-assisted workflow, operator, developer, ChatGPT session and future integration, regardless of department, tenant, platform or agent label. Status: candidate policy and executable recommendation; not deployed, not an approval grant.

## Mandatory preflight
Read MAGOS-CURRENT.md, this policy and the relevant workflow rules. Classify the task and its risks before execution. Use the shared `agents/thinking-effort-router.js` function or authenticated recommendation endpoint when available. For a manual chat, tell the operator the recommended effort and why when the setting needs to change; do not repeatedly announce unchanged settings. Reassess at scope changes, unexpected failures, new ambiguity or evidence gaps.

| Effort | Typical work |
| --- | --- |
| Instant | Simple factual questions, formatting, translation, simple calculations with no consequential uncertainty. |
| Medium | Routine CRM read, verified quote/invoice draft, routine admin, summarization, follow-up draft. |
| High | Architecture, debugging, code changes, tests, integration, identity/data reconciliation, security, deployment, financial reconciliation, governance, unknown task classification. |

Any production write, financial commitment, ambiguous identity, missing evidence, cross-system dependency, security sensitivity, prior failure or irreversible action escalates to High. An operator can raise effort but cannot downgrade the policy minimum. High does not replace evidence, independent QA, approval, or transaction gates. Unknown or malformed risk inputs must not silently lower effort. Risk classification must come from inspected task context; a caller's asserted risk flags are not trusted authorization.

## Model and execution boundaries
Prefer the latest suitable supported model after checking the actual environment, not a permanently pinned consumer model name. In this operator's current ChatGPT menu GPT-6.2 High is the recommended development setting. ChatGPT UI selection is manual unless the platform explicitly exposes a supported control; never claim a setting was changed merely because MAGOS recommended it. API/agent adapters may map the abstract effort to verified provider/model capabilities; no automatic downgrade or undocumented API parameter. If required effort is unavailable, flag it and request an appropriate mode or defer consequential work. Deterministic workflows do not need an LLM invocation merely to follow this policy.

## Implementation and audit
Shared pure decision function returns policy version, task category, recommended effort, reason, risk flags and available-mode status. The recommendation endpoint must not call a model, load business data or grant authority. Record the recommendation, actual verified model/effort or UNKNOWN, reason and policy version in the existing task/audit evidence when integrating AI dispatch. No new audit ledger or agents. Dashboard should show recommended setting and manual action where required. All AI entry points must adopt the policy before global runtime enforcement is declared complete.

## Release gates
Unit and HTTP authentication tests, exact-commit CI, independent QA and approved deployment; verify dashboard and every actual AI entry point, provider capability mapping and audit readback. Reconcile the canonical MAGOS Control Hub and relevant Drive guidance with this Git policy. Current changes do not imply live model switching, dashboard integration, or a production release. Existing governed writer and business approvals remain unchanged.

## Per-prompt standing rule
Every new and follow-up prompt is a fresh effort-classification event, even if the conversation is already active. Apply silently alongside existing Truthmode (evidence and completion status), Pareto/80-20 (highest leverage), Lindymode (durable compounding assets), and offer/conversion thinking when relevant. Use the selected effort for the current task, not the whole conversation indefinitely. For sessions outside the repository, the operator must load this policy through supported project instructions or a prompt preflight; a Git commit cannot configure independent ChatGPT sessions. All actual AI invocation paths must call the shared recommendation before dispatch and record the actual applied setting where verifiable. Until integrated, this is a mandatory human/agent operating rule, not automatic enforcement.
