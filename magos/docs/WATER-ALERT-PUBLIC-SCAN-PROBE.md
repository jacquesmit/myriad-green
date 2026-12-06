# Public web acquisition probe — 6 December 2026

No API credentials are needed for municipal HTML, linked PDFs or the official Johannesburg Water dated image gallery. The probe is read-only and doesn't enable scheduled publishing.

- Official [Johannesburg Water daily notices](https://www.johannesburgwater.co.za/daily-water-notices/) currently use an image gallery. A live acquisition run returned all four December 3 JPEGs, de-duplicated, with hashes. Acquisition isn't evidence of a new December 6 notice. Later live OCR probe encountered an unreachable index and withheld processing. Fixture cases cover all-or-nothing image retrieval and low-confidence OCR handling (six tests passed in total).
- Install or verify a maintained Tesseract executable with English language data on the **approved runner** before using `--ocr`. No public write or private credentials are needed by the probe. Extracted words still need independent checks; the OCR score alone doesn't establish factual accuracy.
- Exact live probes for the [Tshwane service interruptions](https://www.tshwane.gov.za/?cat=60) and [media releases](https://www.tshwane.gov.za/?cat=58) timed out from this workspace. [Rand Water](https://www.randwater.co.za/mediastatements.php) returned 503. Those failures are not evidence of no new notices. Confirm actual host reachability before release; don't bypass blocking controls.
- [ESP](https://esp.info/outages/water) remains discovery only. It can surface municipal-sourced leads and neighbour reports, but neither its summaries nor community reports may auto-publish. No ESP subscription or connector enabled.
- To reproduce: `node --test magos/tests/water-alert-public-web.test.js`; `node magos/scripts/probe-water-alert-public-web.js JOHANNESBURG_WATER --ocr`. The existing scheduler, governed publisher and provisional template were not changed live. Next gate: original Tshwane social evidence shared on December 6 including every attachment, then factual validation, scheduler handoff, replay, styled Journal readback and sitemap on the controlled release.

## Tshwane social acceptance case

- Seed: [@CityTshwane status 2129209114840400031](https://x.com/CityTshwane/status/2129209114840400031), shared on 6 December. Keep the status ID, post timestamp, and printed/effective dates separate. Exact X retrieval did not produce both originals; similar notices with different IDs are not substitutes.
- The [City's official WhatsApp directory](https://www.tshwane.gov.za/?page_id=89085) lists Citywide and regional channels. The public Citywide landing page identifies the channel but does not expose posts via public web retrieval. Treat it as a fallback lead until authorized acquisition is proven; no connection has been deployed.
- Acceptance: independently discover the exact notice, retrieve and preserve every original attachment, validate the content, create one review-only draft using the existing provisional Journal template, and replay without a duplicate. Add a separate regression for a page absent at discovery: if a reliable source manifest or printed numbering declares two pages and only one was recovered, stop before the planner. When completeness cannot be established, route it to review rather than assuming it is complete. A source error is not an empty successful scan.

Exact-photo replay command (optional authorized X reader only):
`node magos/scripts/probe-water-alert-x.js CITY_OF_TSHWANE CityTshwane 2129209114840400031 2`.
It fails closed if an expected photo is absent at discovery, missing from the
download, or byte-identical to another photo. The public municipal scanner
does not depend on this reader. The local exact replay returned
`X_API_NOT_CONFIGURED`; no draft or live scheduling change is evidenced.

## Tshwane linked-image acquisition and corroboration check

Seven targeted tests passed, including download and OCR handoff (stubbed OCR) for two original, City-hosted article images and a missing-image refusal. The City article path recognizes explicitly linked media inside an article; live discovery and OCR for the exact X notice remain unverified. No schedule or publishing change.

Exact social case `2129209114840400031`: matching headline copies trace to the same post and do not establish independent confirmation or supply the missing text. [OurPower](https://www.ourpower.co.za/water-outages/tshwane) and [ESP](https://esp.info/za/gauteng/city-of-tshwane) provided leads, not verification of this exact case. The [2 December City bulletin](https://www.tshwane.gov.za/?p=109210) is a different update. Status: REVIEW_REQUIRED. For corroboration, group copies by their upstream source and match places, report/notice time and the actual claims. Do not fill missing official details from adjacent events. Route matching independent reports to evidence review; leave the existing governed publisher controls intact.
