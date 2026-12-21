# MAGOS Lead Scraper — synthetic dry-run candidate V1

**Status:** offline candidate only; original historical executable has not been recovered. No live collection, CRM import, provider spend, outbound message, production route, schedule, credential/configuration change or deployment is authorized by this module.

## Scope and existing authority

Reuses the existing `classifyCrmProvenance` and `assessInboundEvent` functions in `processor/lead-provenance.js`, and projects review labels using current CRM_Master column names. It has no runtime route, event registration, Transaction Writer access, Google/API/Sheets adapter or new business ledger. Outbound prospects are never inbound enquiries, opportunities, jobs or customers just because a row exists. No canonical IDs are minted.

The existing governed event processor and P3 writer remain the only authority for future authorized business mutations. No preview key is a durable writer receipt or a valid event authorization. Approval metadata cannot make this executable: no apply/commit mode exists.

## Run offline

From an isolated checkout:

```sh
node --test magos/tests/lead-scraper-dry-run.test.js
node magos/scripts/lead-scraper-dry-run.js magos/fixtures/lead-scraper-synthetic.json
```

Use only the checked-in invented fixture records. The CLI accepts one bounded local JSON fixture, rejects non-synthetic IDs and extra provider fields, verifies full declared snapshot headers/count and complete pagination chains, and emits aggregate decisions and synthetic preview fingerprints. Errors are generic and do not echo input values. It neither exports CRM rows nor writes any output file on its own.

The collector consumes recorded *synthetic* Text Search-like response pages containing IDs (optionally consistent resource names and synthetic Maps links for legacy testing), not a live HTTP endpoint. Separate fixture evidence is joined by exact place ID and represents independently obtained business evidence, not data copied from Places responses. No real business/contact data may be supplied to this version. A fixture's declared completeness is an offline test assumption, never verification of real CRM coverage.

## Duplicate and safety logic

| Case | Result |
| --- | --- |
| Same exact provider ID across queries/pages | Consolidate observations into one deterministic preview key |
| One exact existing outbound provider/source match, consistent evidence and canonical identity | EXISTING_SOURCE (no creation) |
| Different Place IDs share a historical feature identifier, shared phone/email/domain or normalized name+address | REVIEW_REQUIRED for all implicated candidates; never merge |
| Exact source collides with multiple CRM rows, non-outbound provenance, repeated/missing CRM identity or unknown opt-out state | REVIEW_REQUIRED |
| Matching source/identity is on do-not-contact | SUPPRESSED_DNC; no contact; a negative opt-out flag is not consent |
| Missing, incomplete, inconsistent or non-synthetic input | Reject batch or hold affected candidates |
| Historic Maps feature identifiers cannot be reconciled to immutable Place IDs | Hold otherwise unmatched candidates; tokens are different namespaces |
| No match in complete synthetic fixture | CANDIDATE_FOR_APPROVAL, NOT write-authorized |

All outcomes explicitly set `authoritative_write_allowed=false` and `outreach_allowed=false`.
The proposed provenance field mapping is `lead_direction=OUTBOUND`, `record_origin=SCRAPER`, `acquisition_source=OUTBOUND_PROSPECTING`, `first_contact_channel=GOOGLE_PLACES`. Keep independently verified source evidence, exact provider identity and source query in canonical named fields only after a separately reviewed mapping. Do not guess a legacy feature-to-Place-ID crosswalk or manufacture contact IDs.

Preview normalization is stricter than the live resolver's phone variants: SA numbers are canonicalized only when syntactically valid, multiple named contact columns are examined, and phone/email/domain/company-address collisions are review signals only. No automatic fuzzy matching or deleting/merging existing records. Native Map/Set, SHA-256, URL, arrays and async-free pure code work with the existing Node >=18 target; optional newer native JS APIs and dependencies are not required.

## Fixture acceptance

- 8 observations, 6 unique provider IDs, 2 repeat observations consolidated.
- One new synthetic candidate held for approval, one exact existing source, three review decisions and one do-not-contact suppression.
- 32 targeted tests on Node 24.24.0 PASS, including a 1,325-record entirely synthetic replay with zero additional candidates, page-chain integrity, conflicting identifiers, canonical identity, DNC and no raw contact output.
- Full exact-candidate regression and hosted release remain separately gated. Synthetic replay is not a production write/read-back or persistent idempotency acceptance.

## Provider and data protection gate

Google's official [Place IDs guidance](https://developers.google.com/maps/documentation/places/web-service/place-id), [field-mask guidance](https://developers.google.com/maps/documentation/places/web-service/choose-fields), and [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies) describe response identifiers and limitations on storing Places content. This candidate does not rely on permission to retain provider business/contact details. Before **any** live provider request or import, establish an approved source/licence, allowed acquisition and retention fields, cost/billing limits, privacy/marketing permission and DNC policy; choose an alternative approved data source if the intended workflow is not permitted. Public access or an API key does not establish permission to build a lead database or send marketing.

## Release gate (all pending)

1. Recover original source or confirm this reconstructed offline candidate is the accepted direction.
2. Independently approve provider/data source and allowed acquisition, retention and outreach policy.
3. Validate a full authorized, read-only CRM identity snapshot, explicitly reconcile old map references and review contact collisions without changing operational records.
4. Design the outbound prospect import contract using existing canonical data ownership, EventEnvelope validation, independent approval and P3 writer. No inbound lead/opportunity writer reuse for scraper rows.
5. Independently review code and run exact-candidate CI and full sequential `npm run test:hostafrica`; preserve approval and release procedures.
6. With separate owner approval, controlled test only: one synthetic/staging transaction, transaction log, read-back, same-key replay, negative/conflict tests, timeout/recovery, rollback, and zero impact on inbound enquiry counts or existing opt-outs. Do not infer success from this preview.

No new agents, public endpoints, databases, live collector, automations, or deployments. The prior draft PR #138 remains an independent inbound enquiry/photo acceptance task.
