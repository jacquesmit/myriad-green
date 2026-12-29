# MAGOS — Content Publishing & Distribution V1

**Owner decision:** 29 December 2026 (SAST). **Standing rule:** approved for implementation; no automatic expiry. **Status:** DOCUMENTED policy only; runtime enforcement, connected social accounts, delivery, dashboard changes and live acceptance are NOT PROVEN by this decision.

Canonical machine-readable policy: [content-distribution.v1.json](../rules/content-distribution.v1.json). Existing dashboard: [MAGOS Operations Command Centre](MAGOS-OPERATOR-DASHBOARD.md). Existing [Water Alert Publisher](MAGOS-WATER-ALERT-PUBLISHER-V1.md), [Journal V4](../../docs/design/JOURNAL-DESIGN-STANDARD-V4.md) and [shared discovery/quality rules](../../SEARCH-AI-DISCOVERY-STANDARD.md) remain authoritative. This is a reusable MAGOS capability, not a separate social bot, CMS, dashboard, scheduling system or new agent hierarchy.

## 1. Owner control in the existing dashboard

Add **Publishing & Distribution** within the existing operator Marketing/Publishing workspace. One content record displays source, canonical link, latest verified revision, channel-specific previews, media eligibility, destination account, connection/permission state, scheduled time, delivery status, real provider ID/link, errors, next action and audit history.

For each tenant, maintain defaults per channel and optional per content-type profiles (water alerts, journal articles, campaigns, announcements, service/product updates, approved case studies and video). Allow the authorized operator to explicitly select or deselect individual destinations for the current item, choose **Automatic / Manual / Disabled**, choose a verified destination account, preview the exact variant, schedule by local timezone or publish selected channels now, cancel unsent work, reconcile failures and disable all distribution. Provide a global channel kill switch. Defaults must not force a new external channel live: default Manual, block unknown/unverified accounts, enable Automatic only with explicit owner authority and applicable independent approval gates.

Policy precedence: non-waivable source/security/media/permission/approval gates → global disable/pause → explicit per-content override → content-type profile → tenant default. The UI must distinguish selected, enabled, connected, authorized, compatible and delivered. A checkbox is not approval or evidence of a provider write. Manual mode requires an authorized publish action; Automatic uses the explicitly approved durable policy and required governance. Read-only operator credentials cannot change policies or publish. Display the policy resolution in the preview and in receipts.

## 2. Supported destinations and format rules

The following are desired channel adapters, subject to verified current official provider capabilities, account scopes, media requirements, policy and availability. Never claim a connector works merely because a platform name is listed.

| Destination | Eligible output |
| --- | --- |
| Myriad Green website | Authoritative article, service/update, image or video |
| Google Business Profile | Relevant local update with supported link/media/action |
| Facebook business page | Text/link, image, video or Reel |
| Instagram professional account | Approved suitable image, carousel, Reel/video |
| LinkedIn company page | Professional text/link, image, video or supported document |
| TikTok business account | Suitable approved short video |
| YouTube business channel | Suitable approved video or Shorts; **never an article-only upload** |
| Threads | Supported short text/link/media |
| X | Supported short text/link/media |

YouTube and TikTok remain selectable as configured future destinations, but show INCOMPATIBLE (not an error) for content without suitable video. Instagram requires appropriate approved media. Do not fabricate visual assets, footage, testimonials, actual outage maps or platform IDs. Generated visual summaries must be clearly editorial, rights-cleared and factual. Verify current platform constraints (format, duration, size, captions, thumbnail, alt text, privacy, account permissions, scheduling) at execution; no fixed undocumented API limits in this rule.

## 3. One authoritative source, adapted channel variants

The authoritative approved publication is the source. For water alerts, hand off only after the existing publisher has an actual final verified public publication/update receipt: canonical source key, exact material revision, WordPress ID/link and all required editorial, source, SEO and public QA gates passed. Do not expose internal draft text, source credentials or private customer data. Material change only; unchanged duplicate notices do not trigger distribution. An unavailable social platform never prevents an eligible website article, and a website publication success is not social delivery success.

Prepare a channel-appropriate caption/summary, accurate date/area/status, relevant link and UTM attribution where appropriate, supported accessibility fields, clear factual source attribution, brand-safe call to action and media adaptation. Do not copy protected third-party images/videos without permission. Do not promote an unverified restoration or secondary-only signal. Revalidate time-sensitive incidents, claims, destination and selected policy at dispatch and replay; cancel/expire stale notices rather than spam. Do not retroactively send an old backlog without explicit selection. No paid advertising or spending permission is implied.

## 4. Authorized execution and receipt contract

Reuse the existing EventEnvelope / governed processor / Transaction Writer and canonical audit/exception authority. Name the executable capability `content-distribution` after the business outcome; do not create an extra AG role or independent authority. Before implementation reconcile existing publishing register/workflow, source ownership, account consent and approval controls. Keep provider credentials in existing private secret management, never Git, frontend, URLs, logs or prompts.

An idempotency identity is the tenant + canonical source content ID + **material revision fingerprint** + channel + verified destination account + publication variant ID. It must not include retry/run time. Persist the approved content/policy snapshot and durable pending transaction before provider send, claim one execution per identity and reconcile legacy/previous deliveries by exact source and provider record. On timeout or ambiguous outcome query the provider and existing receipts before retry. Never blindly resend. A subsequent unchanged replay is DUPLICATE_NO_OP; a material revision updates the previous verified provider post when supported/authorized or, if necessary and authorized, emits one clearly labelled new update with distinct material revision. Never delete or edit third-party content without its own authorization.

Maintain independent states per destination as defined in the policy, including NOT_SELECTED, DISABLED, INCOMPATIBLE, WAITING_APPROVAL, QUEUED, SCHEDULED, EXECUTING, UNKNOWN_OUTCOME, PUBLISHED_VERIFIED, DUPLICATE_NO_OP, RETRY_REQUIRED, REVIEW_REQUIRED, BLOCKED, CANCELLED and EXPIRED. Record exact attempted operation, timestamp, immutable identity, account, mode, policy version, approved variant hash, provider post ID/link if returned, readback verification, failure and next action. Count as successful only after an actual provider response and required readback; reconcile before retries. Preserve all existing release and independent business acceptance gates.

## 5. Initial release sequencing and acceptance

1. Reconcile existing main/active branches, source owners, the existing publishing/dashboard registers and provider accounts; respect Skydive's current scope/resume point. Implement in an isolated PR against the agreed MAGOS baseline; do not change the active Water Alert Publisher or deploy solely because this rule exists.
2. Add read-only dashboard projection of canonical publishing receipts and channel eligibility/permissions. Add guarded policy editing, previews and selected-channel actions using existing authorization. Implement adapter interfaces with mocked provider responses and dry-run plans before live contact.
3. Start with one explicitly selected, verified, owner-authorized business destination and one real eligible content item. No manufactured alert, no automatic retroactive backlog. Preserve the website publisher's original acceptance status. Prove durable receipt, actual provider ID/link, readback, correct selected-only delivery and exact unchanged replay without duplicate. Then extend to additional connected providers after their own controlled tests.
4. Test all policy precedence/override cases; no account, permission, media, approval or stale alert bypass; YouTube skipped without video; partial channel failure does not mask other channels or block website; uncertain result reconciliation; exact replay and material update; scheduled timezone/expiry and cancellation; credential/tenant/role isolation; redacted receipts; responsive desktop/mobile accessible operator controls. Run required repository CI/host release checks and controlled live acceptance for each channel. Do not claim cross-channel production readiness until these tests and actual independent scheduled delivery/replay evidence exist.

**Scope boundary:** No social posts, provider connections, spending, scheduled-task changes, MAGOS runtime changes, existing publisher changes, status promotion, production dashboard changes or deployment are performed by adopting this policy. Register/follow-up work must be reconciled with the existing Global Audit & Remediation Register and active queue before adding or reprioritizing tasks; the existing Skydive execution remains unchanged.
