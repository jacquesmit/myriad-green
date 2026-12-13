# Water Alert Publisher — execution handover

As of 2026-12-13 18:56 SAST. Based on prior execution reports; live WordPress and deployment state not independently rechecked in this documentation turn.

## Implemented / previously validated
- Existing scheduled Water Alert Publisher, two-lane discovery, official-only publication rule.
- Existing runtime and WordPress publisher implementation; prior pilot post 10622 reportedly passed public readback, sitemap and replay checks. See MAGOS-WATER-ALERT-PUBLISHER-V1.md.
- Authenticated WordPress reads, category 426, premium layout and published service destinations reported retrieved.
- Draft 10951 reportedly created and read back for official Tshwane source https://www.tshwane.gov.za/?p=109996 (TSHWANE-109996), dated 12 December. Do not create another draft.

## Current backlog
- 10951: draft only as last reported; recheck source currency, existing record, premium layout, visible FAQ, BlogPosting/FAQPage, Rank Math metadata, tags, public service links; publish if eligible and validate public canonical/index/follow/schema/sitemap. Record exact outcome and URL.
- 10888 Heights HL: reconcile official recovery note without claiming full restoration.
- Waverley/Derdepoort recovery, Danville maintenance, Johannesburg community reports: REVIEW_REQUIRED until original official evidence is retrieved.
- Rand Water: direct access failures reported; use official public alternatives, never infer no alerts. No login bypass or posting to external social platforms.

## Root problem and correction
Repeated runs report the same unfinished gates without completing a write. No demonstrated permission failure for 10951; actual cause of incomplete execution not established. Separate verified execution queue from discovery review queue. Resume existing record at first failed gate, persist state and exact failure, bounded retries, report only material changes. Prioritize unfinished verified eligible work before additional discovery; retain same-day rule for new events and revalidate older backlog. No duplicate creates.

## Production acceptance
Demonstrate verified new event, legitimate revision, exact replay no-op, source failure fail-closed, public readback and sitemap, retry/recovery, unattended scheduled execution. Existing pilot alone is insufficient. Overall PARTIAL. This handover is documentation only; no runtime, WordPress or schedule changes made in this turn.
