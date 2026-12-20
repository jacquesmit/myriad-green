# Myriad Green live frontend QA — 19 December 2026

Status: **PARTIAL/FAIL — read-only evidence; not a release acceptance.**
Tool revision: `07570bc1faec8768d1375d953f3c1fe98c08c0e4`. Fresh isolated PC checkout main, clean, local ahead/behind 0/0. The existing dirty detached checkout was left untouched. Desktop Commander terminal, GitHub authenticated account and WPVibe site-info access verified. Local Playwright Chromium 1.62.0 + Pillow 13.0.0 installed; isolated npm lockfile install completed (177 packages, npm ran with global Node 22 and engine warnings despite isolated Node 24 being available; only axe-core used in this Python audit). No live hosting, business or WordPress changes.

## Evidence
Executed `magos/qa/public-page-audit.py` against the homepage, shop and Rain Bird reference product using approved explicit public URLs. Reports and 9 PNG screenshots are on the PC in `D:\Dev-Projects\00-Tools-And-Setup\MyriadGreen-QA-20261219-evidence`, per-page subdirectories `home`, `shop`, `rain-bird`. All three commands exit 1; all 9 viewports produced reports/screenshots. Third-party requests and mutation endpoints are blocked by the audit, so Failed to fetch may be induced by test policy and is not a proven production failure. No checkout or form submission.

| Page | Width | H1 count | Horizontal overflow | Serious/critical axe findings (affected nodes per rule) |
| --- | ---: | ---: | --- | --- |
| Homepage | 390/768 | 1 | none | color-contrast 3; label-content-name-mismatch 9; link-name 10 |
| Homepage | 1440 | 1 | none | color-contrast 3; label-content-name-mismatch 9 |
| Shop | 390/768 | 3 | none | color-contrast 1; label-content-name-mismatch 14; link-name 10 |
| Shop | 1440 | 3 | none | label-content-name-mismatch 14 |
| Rain Bird 5004 PC | 390/768 | 1 | none | definition-list 1; label-content-name-mismatch 3; link-name 10 |
| Rain Bird 5004 PC | 1440 | 1 | none | definition-list 1; label-content-name-mismatch 3 |

Public URLs: https://myriadgreen.co.za/ ; https://myriadgreen.co.za/shop/ ; https://myriadgreen.co.za/product/rain-bird-5004-pc-pop-up-rotor-sprinkler/

## Independent cloud desktop observation
Homepage screenshot showed oversized logo/unstyled header, missing hero image, multiple unloaded stylesheet links, 2 completed images with no natural width, and jQuery/Elementor references undefined plus an unexpected-dot syntax error. Cause TO_CONFIRM (asset delivery, cache/optimization or browser environment). PC audit reproduced the unexpected-dot error at all three widths; not proof of root cause. Shop and Rain Bird desktop rendered their premium hero and purchase controls; shop DOM 3 H1s (one visible hero), product had two completed failed images, including visible carton-thumbnail placeholder. All three DOMs had zero main landmarks. Rain Bird comparison has 3 alternatives and 4 complementary products; some cards say Check current price while shop shows price for Hunter/K-Rain/ESP-TM2. Data parity TO_CONFIRM; do not infer stock, price validity or checkout functionality.

## Next actions
1. Verify main-site header/asset issue against actual WPVibe/host/cache source and PC screenshots; identify exact owning assets, no blind cache purge or global edit.
2. Fix mobile unnamed navigation links, accessible-name mismatches, contrast, main landmark and duplicate shop H1 using scoped existing templates; verify original behavior after approved changes. Product definition-list and failed gallery assets require targeted review.
3. Compare actual approved baseline/candidate and record visual and purchase journey acceptance separately. Live performance, authenticated MAGOS workflows, automatic external startup checks and required GitHub branch protection remain unverified; future cPanel work remains deferred.


## 19 December — homepage corrective evidence and protected merge
Fresh PC desktop probe before the fix returned HTTP 200 LiteSpeed HIT, zero failed same-origin responses, zero unloaded stylesheets/broken completed images, 52×52 logo, jQuery function and Elementor object. Earlier oversized logo / missing assets were not reproduced; no claim of root-cause remediation for them. CDP script parse trace identified Fluent Forms **form 4** custom JS as CSS pasted into JavaScript; GET customizer verified original CSS 2453 chars and misplaced CSS 667 chars. Read installed plugin controller and service confirmed native POST customizer persists only CSS/JS. Backed up exact old and new values on PC at `D:\Dev-Projects\00-Tools-And-Setup\MyriadGreen-QA-20261219-evidence\form-4-customizer-rollback-20261219.json`. Applied only form 4: retained existing CSS and moved compact spacing rules into CSS scoped via .fluent_form_FF_ID, cleared malformed JS. Native save PASS, readback exact CSS 3156 chars, JS empty. First cached probe still showed old script; WPVibe purged only homepage URL via LiteSpeed, no object/Elementor flush. Subsequent PC desktop probe HTTP 200 cache MISS, no unexpected-dot syntax error, no failed same-origin responses, no unloaded style links or broken completed images, 52×52 logo, jQuery and Elementor loaded. Remaining 'Failed to fetch' under restricted test policy TO_CONFIRM; no form submission or genuine lead acceptance exercised. Full mobile/tablet/desktop accessibility, shop and Rain Bird repairs still pending. No template rebuild, price, stock, form fields, notification, indexing or runtime deployment changes.

Protected main confirmed via owner GH CLI and connector, both required checks, strict, administrators enforced, no force push or deletion, 0 mandatory approvals; intentional failed check PR144 blocked, closed unmerged. Successful protected PR still to be recorded after this PR passes.


## 19 December — post-form4 full responsive repeat
All 9 viewports completed; new PNGs/results.json are under PC evidence `post-form4/home`, `post-form4/shop`, `post-form4/rain-bird`. Home now has no unexpected-dot error at 390/768/1440. Each of the three page audits still exits 1 due to Failed to fetch under deliberate network restrictions, and serious axe findings remain identical to initial table. No horizontal overflow across all nine. Homepage H1 1, shop H1 3, Rain Bird H1 1 (axe reports heading one not accessible/visible), common mobile link-name 10 each, label-name mismatch home 9/shop 14/product 3, contrast home 3/shop 1 mobile/tablet, product definition-list 1. Release remains FAIL; do not mistake successful rendering fix for full accessibility or customer journey acceptance. PR145 positive protected merge SHA 9b9bbdc after both checks PASS. See MAGOS current/history for governance receipt.
