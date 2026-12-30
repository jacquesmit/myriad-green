# MAGOS Water Intelligence & Alert Publisher — V1

**Status:** CODED CANDIDATE on `codex/magos-water-alert-publisher-20261124`.  
**Decision date:** 24 November 2026.  
**Owner system:** MAGOS.  
**Scope:** verified Gauteng municipal water notices → dedupe → lifecycle → Myriad Green Journal publication plan → later governed WordPress publisher adapter.

## Purpose

This module turns verified municipal water information into a durable Myriad Green content and lead-generation asset without creating a parallel CMS, CRM, finance store or ungoverned autonomous publisher.

Initial source classes:

- City of Tshwane;
- Johannesburg Water;
- Rand Water;
- later municipalities/providers only after explicit source registration.

Initial alert classes:

- tanker distribution;
- water interruption;
- low-pressure/system pressure;
- water restrictions;
- recovery updates;
- water-quality notices.

The module is designed around the real Journal work already proven manually on Myriad Green: water notices need exact dates, affected areas, source provenance, internal links to relevant area/service/product pages, SEO/AEO/GEO structure and a clear `ACTIVE → RECENT → HISTORICAL` lifecycle.

## Two-lane intelligence model

MAGOS uses two distinct evidence lanes:

1. **Official alert lane — publication-eligible.** Registered City of Tshwane, Johannesburg Water, Rand Water and later approved municipal sources may authorize a Journal create/update only after exact source verification.
2. **News/community discovery lane — verification-only.** Credible local news, community publications, municipal reporting and relevant public social posts may surface an event for investigation, but they **cannot authorize publication**. MAGOS must locate and verify the corresponding official municipal/Rand Water source first. Without official corroboration the finding remains `REVIEW_REQUIRED`.

This protects speed of discovery without allowing a media report, repost or community claim to become a Myriad Green factual alert by itself.

## Architecture

```text
news/community signal -> official-source corroboration gate
                              |
official municipal source ----+
  -> source verification
  -> immutable source_event_id
  -> normalized WaterAlertNotice
  -> exact duplicate/update detection
  -> ACTIVE / RECENT / HISTORICAL
  -> exact published area-page mapping
  -> service/product link policy
  -> SEO/AEO/GEO publication plan
  -> WordPress publisher adapter [PENDING]
  -> read-back of post ID / canonical URL / sitemap presence [PENDING]
  -> MAGOS evidence / run status [PENDING]
```

### Implemented source files

- `magos/content/water-alert-publisher.js`
- `magos/rules/water-alert-publisher.v1.json`
- `magos/tests/water-alert-publisher.test.js`

The planner is deterministic and has **no side effects**. It does not contain WordPress credentials and it cannot publish a post by itself.

## Source verification contract

Automatic publication may only be considered when:

1. provider is in the explicit source registry;
2. immutable `source_event_id` exists;
3. source is an approved official website domain **or** an exact approved official social account;
4. alert type is registered;
5. effective date exists;
6. at least one affected area exists;
7. title exists;
8. the notice is currently `ACTIVE` under V1 lifecycle rules.

Social-platform domain alone is never enough. An X/Facebook repost is not official merely because it repeats a City notice. The exact registered provider account is required.

Unverified, ambiguous or historical material returns `REVIEW_REQUIRED`.

## Dedupe and update semantics

Stable source key:

```text
WATER_ALERT|<PROVIDER>|<SOURCE_EVENT_ID>
```

The normalized notice is separately hashed to produce a content fingerprint.

- same source key + same fingerprint → `DUPLICATE_NO_OP`
- same source key + changed fingerprint → `UPDATE_EXISTING`
- new source key → `CREATE_NEW`
- uncertain source → `REVIEW_REQUIRED`

Never create a second Journal post merely because an official notice was edited. Update the existing post associated with the same immutable source event.

## Lifecycle

V1 states:

- **ACTIVE** — effective today/future or explicitly valid through today;
- **RECENT** — ended/passed within seven days;
- **HISTORICAL** — older than seven days;
- **UNKNOWN** — no valid effective date.

Only ACTIVE notices can be eligible for automatic publication in V1. RECENT and HISTORICAL notices remain useful archive/search evidence but must not be automatically promoted as current.

## Internal-link policy

The planner always provides the strongest relevant owned routes:

Primary:

1. Water backup solutions during outages;
2. Municipal water backup solutions;
3. Backup Water Systems hub.

Secondary:

- water storage during outages;
- JoJo tank backup integration;
- low-water-pressure solutions;
- pumps;
- irrigation;
- emergency water-system support.

Commerce:

- water-storage tank shop;
- pump shop;
- irrigation equipment shop.

### Area pages

Affected suburb/location links are **not hard-coded as guesses**.

The publisher must read the current WordPress site index and include an area page only when:

- the page is actually published;
- its area name exactly matches a normalized affected area.

If the notice mentions Bronkhorstspruit but Myriad Green has no published Bronkhorstspruit page, the alert may mention the place but must not invent a local internal URL.

## SEO / AEO / GEO contract

Every publish plan includes:

- focus keyword;
- bounded search title;
- bounded meta description;
- `BlogPosting` schema requirement;
- visible quick-answer/FAQ content;
- `FAQPage` schema requirement where FAQ answers are present;
- exact affected geographic entities;
- canonical official source URL;
- current/historical lifecycle state.

Source facts must remain source facts. Myriad Green service/product copy must be visibly separate from municipal claims.

## WordPress publishing boundary

**Candidate adapter now implemented in Git; live installation and credentialed acceptance remain pending.**

The planner returns:

- `READY_TO_PUBLISH`;
- `UPDATE_EXISTING`;
- `DUPLICATE_NO_OP`;
- or `REVIEW_REQUIRED`.

It also returns `wordpress_adapter_required:true`.

A future publisher adapter must:

1. use a dedicated private credential, distinct from runtime/operator/lead/payment credentials;
2. never accept caller-supplied `verified:true` as authority;
3. search existing posts by canonical source key before writing;
4. create/update only the Local Water Alerts category;
5. write Rank Math metadata/schema through the supported WordPress path;
6. read back post ID, status, canonical URL, source metadata and sitemap inclusion;
7. replay the identical source event and prove no duplicate post is created;
8. preserve rollback/revision evidence;
9. record failure as REVIEW/BLOCKED rather than claiming publication.

WPVibe/manual WordPress work can remain the temporary operator path while the publisher adapter is unvalidated.

## Scheduler / monitor

The intended schedule is a condition watch running several times per day.

Each run:

1. checks official municipal sources **and** secondary news/community sources for material water events since the previous successful run;
2. treats secondary sources as discovery signals only and seeks official corroboration before any publication;
3. normalizes and verifies officially corroborated notices;
4. checks existing Journal source keys;
5. skips duplicates;
6. prepares a publish/update plan;
7. publishes only after the WordPress adapter passes production acceptance;
8. otherwise reports the exact pending plan for operator execution.

Do not create daily filler posts when there is no material verified event.

## Production acceptance gates

| Gate | Requirement | Current |
| --- | --- | --- |
| WAP-01 | deterministic source verification | CODED |
| WAP-02 | source-key dedupe + content fingerprint | CODED |
| WAP-03 | ACTIVE/RECENT/HISTORICAL lifecycle | CODED |
| WAP-04 | exact published area-page mapping | CODED |
| WAP-05 | service/product link policy | CODED |
| WAP-06 | SEO/AEO/GEO plan | CODED |
| WAP-07 | unit + authenticated runtime endpoint tests | PASS on PR #99 GitHub CI |
| WAP-08 | authenticated WordPress publisher adapter | CODED + CI PASS; merged in PR #100 |
| WAP-09 | live create + read-back | NOT VALIDATED |
| WAP-10 | same-key replay / no duplicate | NOT VALIDATED |
| WAP-11 | update-existing live notice | NOT VALIDATED |
| WAP-12 | sitemap/indexability read-back | NOT VALIDATED |
| WAP-13 | rollback/revision acceptance | NOT VALIDATED |

## Truthmode

**IMPLEMENTED:** deterministic planning library, rules registry and unit tests on candidate branch.

**DOCUMENTED:** source policy, lifecycle, internal-link policy, publishing boundary and acceptance gates.

**VALIDATED IN GIT:** PR #99 MAGOS Runtime P2, Document Extract and Evolving Status Gate passed on the reviewed implementation head. This is source/CI validation, not deployment.

**IMPLEMENTED CANDIDATE:** separately authenticated WordPress companion plugin + MAGOS Node publisher adapter + protected runtime publish endpoint.

**NOT PRODUCTION COMPLETE:** no HOSTAFRICA deployment of this feature, no live runtime endpoint acceptance and no unattended live WordPress write/read-back/replay test have occurred.

## Next implementation

Build the WordPress publisher adapter as a separately authenticated boundary, then execute one controlled City of Tshwane test notice through:

```text
source -> plan -> create/update post -> Rank Math -> public read-back
       -> sitemap read-back -> same-key replay -> no duplicate
```

Only after that gate passes should the recurring automation be allowed to publish without operator intervention.


## WordPress publisher adapter — candidate implementation

Source files:

- `magos/wordpress/mgos-water-alert-publisher.php`
- `magos/wordpress/assets/water-alert.css`
- `magos/content/wordpress-water-alert-publisher.js`
- `magos/scripts/package-water-alert-plugin.sh`
- `.github/workflows/magos-water-alert-wp.yml`

Runtime boundary:

`POST /v1/content/water-alert/publish`

This endpoint uses `X-MAGOS-Water-Alert-Token`, which must be a separate >=32-character credential and cannot equal the runtime, operator, lead, supplier, quote, cost, job or procurement credentials.

The runtime ignores caller claims that a notice is verified or publish-ready. It:

1. reads the notice;
2. discovers exact published Myriad Green area pages from the live WordPress REST index;
3. re-runs the MAGOS source/lifecycle planner;
4. stops at `REVIEW_REQUIRED` unless the source is verified and ACTIVE;
5. sends only the server-created plan to the WordPress companion;
6. reads the canonical post back by immutable source key;
7. fetches the public post and verifies source/fingerprint markers plus FAQ schema;
8. verifies the canonical post URL appears in `post-sitemap.xml`.

### WordPress companion controls

The companion:

- authenticates with a dedicated bearer secret configured privately as `MAGOS_WATER_ALERT_PUBLISH_TOKEN`;
- resolves an existing post by `_mgos_water_alert_source_key`;
- returns `DUPLICATE_NO_OP` for an identical fingerprint;
- updates the same post for a changed fingerprint;
- refuses duplicate source-key ambiguity;
- requires the existing `local-water-alerts` category;
- resolves only pre-existing tag slugs and never creates taxonomy;
- filters all internal links to `https://myriadgreen.co.za` URLs resolving to currently published WordPress objects;
- stores source URL, alert type, affected areas and FAQ evidence as post metadata;
- writes Rank Math title, description and focus keyword;
- emits public provenance markers and FAQPage JSON-LD;
- uses a scoped, versioned alert stylesheet;
- validates optional featured media before the post write.

### Reproducible release artifact

The `MAGOS Water Alert WordPress Publisher` GitHub workflow lints the PHP source, runs the Node/runtime/source-contract tests, builds `magos-water-alert-publisher.zip`, verifies its file list and checksum, and uploads the ZIP + SHA-256 for controlled installation.

A green artifact is **not** proof of live installation. Production PASS still requires exact plugin checksum, private credential configuration, route authentication tests, one controlled real-source create/read-back, same-key replay, same-source update, sitemap verification and rollback evidence.


### Merge evidence — PR #100

- PR #100 merged to `main` at `96562c1ab2eda4ea983eced2a9e754edc508f5f8`.
- Exact PR head `7a575f8c3a534856a8acefae422a34d0326b9746` passed:
  - MAGOS Water Alert WordPress Publisher;
  - MAGOS Runtime P2;
  - MAGOS Document Extract Tests;
  - MAGOS Evolving Status Gate;
  - MAGOS WordPress Signature Bridge.
- Publisher workflow artifact `magos-water-alert-publisher-plugin` was produced with GitHub artifact digest `sha256:3e02b58eed858d6a591b6c07c38c4de422cdce25c0109ba795a6379919bc8fc9`.
- This proves source/CI/package acceptance only. It does **not** prove the plugin is installed or enabled on live WordPress, that the dedicated secret is configured, or that HOSTAFRICA runs the merged Node SHA.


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


## 29 December 2026 — Water Alert Publisher host-native discovery candidate

**CODED CANDIDATE ONLY — not deployed, not unattended publication acceptance.** Existing timer 16:15 SAST run `a2a0854d-57d0-8333-8b70-9d5d4b1e0124` recorded completed 16:17:55 after approximately 10.24 seconds, no result/chat reference. Authenticated WordPress receipt read at intake showed stale 13:14:21 IN_PROGRESS checkpoint, `last_scheduled_receipt=null`, both independent acceptance flags false. Inline #11398 (Soweto) remains published and canonical; no post was altered during this candidate. Exact latest reviewed main `b8b2641223c590531fb554d3c3a09f43061b5fea`; owner's desktop is offline, no current host checkout or deployment evidence. Existing companion plugin 0.1.0 active, WooCommerce Action Scheduler queue hook present, no MAGOS water collector hook in live cron evidence.

This isolated candidate adds a disabled-by-default Action Scheduler discovery stage inside the existing companion, writing read-back per-provider checkpoints and bounded exact primary-detail captures into the **same** `mg_journal_publisher_receipt_v1.host_collector` subtree. Staggered provider/secondary jobs, constrained TLS/domain requests, explicit failure and incomplete checkpoint carry-forward. The existing scheduled/inline receipts and acceptance are untouched; no source candidate may call the legacy publisher. Source contract tests 8/8 locally, actual PHP fixture/CI/package/deployment/host acceptance pending. Current WPVibe source reads: Tshwane archive exposed official Roodeplaat web:110625, JHB daily archive reachable; Rand Water direct home and media returned HTTP 526 (source unavailable, no inference of no alerts). Existing V4 source facts, exact product/media/SEO/public QA, post status and social authority remain mandatory. Next: candidate CI, controlled test of the host job on the existing ledger, complete factual verification + V4 transactional publishing and dashboard-visible outcome, then and only then replace the unreliable ChatGPT timer. No Skydive startup/resume point, MAGOS runtime, ecommerce or other WordPress settings modified.


### Candidate operation, verification and rollback (not deployed)

- Existing companion class `MAGOS_Water_Alert_Host_Collector` adds hook `mgos_water_alert_host_collect`, group `magos-water-alert`; provider-specific jobs use the current SAST schedule translated to UTC and short offsets. No change to PHP/Node runtime versions, old publication endpoint or Journal layout. No new CMS/queue service; uses installed WooCommerce Action Scheduler.
- Opt-in constant `MAGOS_WATER_ALERT_HOST_COLLECTOR_ENABLED` defaults false. Do not set it in production until code/package CI and approved controlled deployment; use the existing release register, plugin ZIP/sha256, backup and rollback artifact. Do not install merely to test. Existing site queue runner and PHP DOM must be verified; host cron/queue liveness is not established by the WordPress cron listing.
- Host collector checkpoints merge into the existing option, read back after each actual route. No post changes; no publish button or call to the older V1 publisher. Exact candidate source URLs/IDs, bounded official article text and hash are evidence **for verification** not verified facts or active notices. Unparsed, non-HTML/PDF, platform authentication and HTTP/TLS failures require review/alternative retrieval. Secondary listings remain discovery only. Source handles are exact; no TLS bypass or arbitrary redirects.
- Before activation, reconcile existing option ownership and suspend concurrent ledger-writing automation during the controlled smoke window; collector's own lease serializes its callbacks but does not provide compare-and-swap against WPVibe option updates. Do not activate two publication engines. Restore existing timer if the candidate fails. On deployment, observe a real host-scheduled callback, all four jobs and incremental/read-back receipts; test unavailable route and interrupted-run continuation without modifying news posts. Turn off the flag and cancel only this collector's group of pending actions for rollback, restoring the reviewed plugin ZIP if needed. Do not delete the Journal ledger.
- Next stage must implement exact notice text/image/PDF extraction and factual/active-event and follow-up verification; dedupe existing protected key and legacy URLs/IDs, V4 draft creation/SEO/product validations, saved verification before publish, public canonical/schema/archive/sitemap and same-key replay. The existing V1 endpoint renders older markup and directly publishes; it is not an acceptable V4 autonomous delivery shortcut. No scheduling acceptance flag until genuine independently discovered real public publication plus subsequent independent replay. Continue owner-selected social distribution only via the approved MAGOS policy after website release gates.
- References inspected 29 Dec: https://actionscheduler.org/api/ ; https://developer.wordpress.org/reference/functions/wp_safe_remote_get/ ; authenticated live WordPress plugin/cron/ledger and provider archive readbacks. PHP fixture is offline stubs, not production execution.


### 30 December 2026 — controlled host collector smoke and coordinated ledger candidate

**Live discovery smoke PASS, recurring operation gated.** Owner-approved immutable candidate 68a9803a52dda88955a05d6e29370a01fd53858f (PHP blob c0d7010e54d31a1ac234f47038e021ae83b3f2f9) deployed into the existing WordPress companion with private rollback and unchanged CSS; four CI checks passed. Host PHP 8.5.14, DOM/Action Scheduler and loader checks PASS. Scoped Action Scheduler callbacks 64250–64253 completed at 10:38:25–27 SAST; 12 routes attempted and all four durable host receipts read back. Tshwane 110625 official body captured; JHB unparsed; Rand Water home/media cURL 60 TLS chain failure; eNCA 404/EWN secondary signal. Receipt and known records preserved exactly, no posts or socials changed, both scheduled acceptance flags remain false. Recurring jobs canceled and feature flag remains off after smoke; original timer resumed. See [PR #164 evidence](https://github.com/jacquesmit/myriad-green/pull/164#issuecomment-8215286177).

**NEW CODE CANDIDATE — not deployed:** shared short MySQL advisory lock (read-only SELECT, no mutating SQL) serializes host receipt merges with a narrowly scoped administrator-authenticated `GET/POST /mgos/v1/water-alert-ledger` route. GET returns publisher-only fields and content revision; POST takes `mode`, `expected_revision`, and `patch` (allowed fields only), verifies revision, immutable known keys, inline/scheduled separation, writes the same nonautoload option, and returns readback. Host fields never enter publisher patches; host progress does not invalidate the publisher revision. While collector enabled, uncoordinated option replacement fails closed; disable collector to restore legacy WP-CLI option-write route. No new CMS, database, source authority or publication endpoint; never bypass V4 editorial/public acceptance. Test collision, stale revision, auth, preservation, exact key checks, blocked direct write and independent deployed queue. Update existing timer's receipt write path only after exact candidate CI and live API validation, preserve authenticated option get/receipt readback and publication protections; enable recurring jobs only after this change and verified rollback. No scheduler acceptance inferred from operator smoke. Preserve Skydive and ecommerce boundaries.
