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

## External startup and required merge gate
Run `node magos/scripts/session-preflight.js --external` on an authorized engineering checkout. It reads the approved origin's main SHA and public website HTTPS and MAGOS health/readiness. It does not update refs, authenticate to WordPress/runtime, read business rows or prove deployed SHA. A mismatch means reconcile before editing; do not reset a dirty checkout. Verify WPVibe with its connected site metadata, browser by actual launch, runtime identity through the existing authenticated read-only release probe, and read/reconcile the handoff. A report remains PARTIAL until those checks are evidenced; no standalone script can certify the ChatGPT connectors. Do not run live probes in untrusted PR CI.

Once exact candidate CI and the unrelated-file case pass, an owner/admin can require the unique **MAGOS required checks** job from GitHub Actions on main. It evaluates three existing reusable workflows for MAGOS paths, skips them for unrelated paths, and fails closed on failures, cancellation or missing scope. Preserve existing rules, inventory all direct-main writers before requiring PRs, and confirm the repository plan and administrator access. Do not require path-filtered standalone jobs. Verify actual protection read-back and both passing and blocked PR behavior; until then branch enforcement is not PASS.

### Optional startup browser and authenticated build evidence
Set `MAGOS_QA_PYTHON` to the authorized isolated QA virtual environment's Python executable and run `node magos/scripts/session-preflight.js --external`. It launches a local Chromium smoke without sending runtime credentials to the child. If the authorized shell already has `MAGOS_RUNTIME_TOKEN`, the same startup check makes only a GET request to the fixed MAGOS runtime build endpoint, verifies the process-start attestation, and emits status and SHA only. Supply `MAGOS_EXPECTED_GIT_SHA` only from independently verified deployed provenance; a match to main is not assumed. Missing credentials remain TO_CONFIRM; do not print them, add to Git, or automatically source unrelated secret files. The report also fingerprints required policies and handoff bytes, not their interpretation. Actual WPVibe connector access and handoff reconciliation remain a separate session obligation. Never infer access from health or configure unattended production writes.

## Native JavaScript startup compatibility
Read [the canonical standard](../docs/MAGOS-JAVASCRIPT-STANDARD.md) and inspect the preflight javascript_capabilities output in the actual executing Node environment. Verify intended production and browser targets separately. Missing optional features do not block the existing startup; retain tested compatible implementations.
