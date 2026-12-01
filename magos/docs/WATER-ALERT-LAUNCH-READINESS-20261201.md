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
