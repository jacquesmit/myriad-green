# Shared frontend QA procedures — candidate 19 December 2026

## Startup
Run from a verified checkout: `node magos/scripts/session-preflight.js`. Check local HEAD, working tree, required documents and tracking state; reconcile remote freshness separately. Verify authorized GitHub, WPVibe, browser and any required runtime access. A local PASS is not a full startup PASS. Review current handover and distinguish live SHA from candidate.

## Isolated tooling (never installed on HostAfrica or WordPress)
Node 24 QA environment only; MAGOS runtime engine and dependency manifest are unchanged.
```bash
cd magos/qa
npm ci --ignore-scripts --no-fund --no-audit
npm run lint
npm run audit:deps
python -m pip install playwright==1.62.0 Pillow==13.0.0
python -m playwright install --with-deps chromium firefox webkit
cd ../..
python magos/qa/operator-browser.py /tmp/magos-qa/head
MAGOS_QA_LIGHTHOUSE=1 python magos/qa/operator-browser.py /tmp/magos-qa/head
```
CI also compares exact PR base source and head on Chromium, retains screenshots/diffs, fails newly increased serious/critical axe findings, tests Firefox/WebKit and records CSS feature support. Visual differences require review rather than automatic aesthetic approval. Lighthouse scores are diagnostic; define measured target and baseline before claiming performance acceptance. Dependency audit checks the isolated QA lockfile; runtime dependency review remains separate. No thresholds proving universal WCAG, field Core Web Vitals, or business acceptance.

## Website and ecommerce
Use this same QA workspace rather than installing an unrelated stack in WordPress or WooCommerce; keep separate repository ownership and approval gates. For an approved public page, run `python magos/qa/public-page-audit.py https://myriadgreen.co.za/approved-page/ /tmp/page-qa`. The actual URL must be selected from existing evidence. The tool is an explicit read-only navigation, blocks non-GET/HEAD and third-party traffic and common cart/account/admin/write endpoints, audits at three viewport widths, and retains screenshots and axe reports. No credentials, form submissions, purchases, live changes, or scheduled public-page requests. This is not a substitute for authorized real checkout, quote, booking, source data, performance or conversion testing. Compare baseline and candidate screenshots with documented reviewer acceptance.

## Closeout
Record exact commit/PR, changed paths, actual test outcomes/artifacts, unresolved tool access, before/after evidence and rollback. Keep both MAGOS current and historical status records updated for code changes. Required GitHub status checks/branch rules must be independently verified and configured only when candidate CI is green and existing release policy is preserved. No production deployment authorized. 
