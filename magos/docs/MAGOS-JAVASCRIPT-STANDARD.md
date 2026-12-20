# Native JavaScript adoption and compatibility — 20 December 2026

Owner directive: evaluate and use suitable native JavaScript in relevant startups and implementations across Myriad Green and MAGOS. Prefer existing validated code if no measurable benefit; do not force upgrades, rewrites, dependencies or production changes.

## Mandatory startup procedure
Run the existing session preflight on the authorized checkout. Read the required policy and inspect `javascript_capabilities` alongside Node version. AVAILABLE means the named methods exist in the executing process; it is not a behavioral test or proof of hosted/browser support. UNAVAILABLE is informational, not a blocked startup by itself. Determine actual target versions and browser support independently. Select native implementation or preserve a tested compatible implementation; record adoption/exclusion and test outcomes for material changes.

| Feature | Adopt where useful | Compatibility / safeguards |
|---|---|---|
| Temporal | Business dates, bookings, Johannesburg time-zone and calendar arithmetic | Keep existing Date behavior until actual targets support it or a separately approved tested polyfill is justified; distinguish date-only, instant and business zone. |
| Iterator helpers | Lazy bounded filtering and mapping of large intake streams | Preserve ordering and single-use semantics; existing array/generator code remains supported; measure memory/performance where relevant. |
| Set union/intersection/difference | Canonical ID reconciliation and duplicate analysis | Retain normalization and existing writer idempotency; sets are not durable duplicate prevention. |
| Promise.try | Unified synchronous/asynchronous exception chains | Preserve async/await and try/catch where clearer; verify callback timing/error behavior. |
| RegExp.escape | Literal user input embedded in dynamic regex | Prefer literal searching if sufficient; no homemade partial escaping, no regex injection or unsafe patterns; preserve other validation boundaries. |

Do not rely on any API merely because the latest browser supports it. The runtime manifest declares Node >=18 and QA uses isolated Node 24 tooling; no engine, lockfile, host or browser baseline changes are authorized by this policy. Check the actual host version separately. Avoid introducing unguarded modern built-ins into shared runtime code. Validate native and unsupported/fallback paths, preserve permissions and release gates, and record exact CI and production evidence separately. A capability probe neither runs business actions nor validates them.

## Official references (MDN)
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/union
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape
