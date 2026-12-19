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
