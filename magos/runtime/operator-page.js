'use strict';

function operatorPage() {
  return `<!doctype html>
<html lang="en-ZA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAGOS | Operations</title><link rel="stylesheet" href="/operator.css"><script defer src="/operator.js"></script></head>
<body>
<a class="skip" href="#content">Skip to work area</a>
<div class="workspace">
  <aside class="rail">
    <div class="brand"><span class="monogram" aria-hidden="true">MG</span><div><strong>Myriad Green</strong><small>MAGOS BUSINESS SYSTEM</small></div></div>
    <nav id="filters" aria-label="Workstreams"></nav>
    <div class="rail-note">Myriad Green Group<br><span>Internal operations</span></div>
  </aside>
  <main id="content">
    <header class="topbar">
      <div><p class="eyebrow">MYRIAD GREEN / OPERATIONS</p><h1>MAGOS / Myriad Green</h1><p>Operations command centre</p><p id="deployment" role="status">Deployed code: not yet verified</p></div>
      <div class="topbar-actions"><button id="operator-theme" class="secondary" type="button" aria-pressed="false">Light theme</button><span class="badge" id="connection">Locked</span></div>
    </header>
    <section class="access" aria-label="Dashboard access">
      <a id="google-login" class="button" href="/operator/auth/start" hidden>Sign in with Google</a>
      <form id="login" autocomplete="off">
        <label id="credential-label" for="credential">Dashboard access token</label>
        <div class="access-actions">
          <input id="credential" type="password" autocomplete="off" spellcheck="false">
          <button id="load" type="submit">Load live operations</button>
          <button id="clear" class="secondary" type="button" hidden>Lock</button>
          <button id="security-open" class="secondary" type="button" hidden>Users &amp; security</button>
        </div>
      </form>
      <p id="message" role="status">Enter your dashboard access token to load the MAGOS registers.</p>
    </section>
    <section id="security-panel" class="panel" aria-label="Users and security" hidden>
      <div class="panel-head"><div><h3>Users &amp; security</h3><p>Owner only. Public registration disabled.</p></div>
      <button id="security-close" class="secondary" type="button">Close</button></div>
      <div class="panel-head"><p>Human sessions expire after eight hours. Sign out every device if access is compromised.</p>
      <button id="revoke-all" class="secondary" type="button">Sign out all devices</button></div>
      <div class="panel-head"><p id="security-message" role="status"></p></div>
      <div class="table-wrap"><table><thead><tr><th scope="col">Time (SAST)</th><th scope="col">Security event</th></tr></thead><tbody id="security-events"></tbody></table></div>
    </section>
    <section id="water-alert-panel" class="panel" aria-label="Water intelligence" hidden>
      <div class="panel-head"><div><h3>Water intelligence</h3><p>Municipal notice automation — read-only monitoring.</p></div>
      <button id="water-alert-refresh" class="secondary" type="button" disabled>Refresh automation status</button></div>
      <p id="water-alert-status" role="status" aria-live="polite">Status not checked.</p>
      <button id="water-source-check" class="secondary" type="button">Check municipal sources</button>
      <p id="water-source-status" role="status" aria-live="polite">Sources not checked.</p>
      <p>Discovery results do not authorize publication.</p>
      <fieldset id="water-control" hidden>
        <legend>Scheduled and direct autonomous publication controls</legend>
        <p>Requires the separate publication credential. It is not stored in the browser. Pause does not interrupt an active cycle or disable legacy manual publishing.</p>
        <label for="water-control-token">Publication credential</label>
        <input id="water-control-token" type="password" autocomplete="off" spellcheck="false">
        <button id="water-pause" class="secondary" type="button">Pause automation</button>
        <button id="water-resume" class="secondary" type="button">Resume automation</button>
        <p id="water-control-result" role="status" aria-live="polite"></p>
        <details id="water-retry-details">
          <summary>Retry a pending publication</summary>
          <p>Use the original notice record. Only an existing pending publication with unchanged, independently verified content is eligible. A publication credential is required for each action.</p>
          <label for="water-retry-notice">Original notice record (JSON)</label>
          <textarea id="water-retry-notice" rows="6" autocomplete="off" spellcheck="false"></textarea>
          <button id="water-retry" class="secondary" type="button">Retry pending publication</button>
          <p id="water-retry-result" role="status" aria-live="polite"></p>
        </details>
      </fieldset>
    </section>
    <section id="overview" aria-labelledby="overview-title">
      <div class="section-heading"><div><p class="eyebrow">OPERATING PICTURE</p><h2 id="overview-title">Command Centre</h2></div><span id="asof"></span></div>
      <div id="metrics" class="metrics"></div>
      <div class="panel">
        <div class="panel-head"><div><h3>Action queue</h3><p>Next actions from quotes, jobs, procurement and exceptions.</p></div></div>
        <div class="table-wrap"><table><thead><tr><th scope="col">Workstream</th><th scope="col">Canonical record</th><th scope="col">Required action</th></tr></thead><tbody id="queue"></tbody></table></div>
        <div id="queue-pages" class="pagination" hidden></div>
      </div>
    </section>
    <section id="department" aria-labelledby="department-title" hidden>
      <div class="section-heading">
        <div><p class="eyebrow">DEPARTMENT WORKSPACE</p><h2 id="department-title"></h2><p id="department-note"></p></div>
        <a id="source" class="button secondary" target="_blank" rel="noopener noreferrer" hidden>Open register ↗</a>
      </div>
      <section id="delivery" class="panel" aria-label="MAGOS delivery targets and completion gates" hidden>
        <div class="panel-head"><div><h3>Delivery and rollout tracker</h3>
          <p>Proposed dates, not delivery promises. Progress is read from authoritative capability gates.</p>
          <p id="delivery-summary" role="status"></p></div></div>
        <div class="table-wrap"><table><thead><tr>
          <th scope="col">Milestone / proposed target</th>
          <th scope="col">Recorded gates</th>
          <th scope="col">Status / next action</th>
        </tr></thead><tbody id="delivery-rows"></tbody></table></div>
      </section>
      <section id="conversion-funnel" class="panel" aria-label="Conversion by acquisition source" hidden>
        <div class="panel-head"><div>
          <h3>Acquisition source to job</h3>
          <p>Canonical opportunities, quotations and linked jobs. Not collected revenue or proven profit.</p>
          <p id="conversion-funnel-status" role="status"></p>
        </div></div>
        <div class="table-wrap"><table>
          <thead><tr><th scope="col">Original acquisition source</th><th scope="col">Opportunities</th><th scope="col">Quoted</th><th scope="col">Recorded accepted</th><th scope="col">Linked jobs</th></tr></thead>
          <tbody id="conversion-funnel-rows"></tbody>
        </table></div>
      </section>
      <div id="directory" class="directory" hidden></div>
      <div id="records" class="panel" hidden>
        <div class="panel-head">
          <p id="record-count"></p>
          <label class="search"><span>Search records</span><input id="search" type="search" placeholder="ID, name, status or action"></label>
        </div>
        <div class="table-wrap"><table><thead><tr><th scope="col">Record</th><th scope="col">Status</th><th scope="col">Next action</th></tr></thead><tbody id="rows"></tbody></table></div>
        <div id="record-pages" class="pagination" hidden></div>
      </div>
      <section id="detail" class="panel detail" aria-label="Record details" hidden></section>
    </section>
    <footer>Canonical MAGOS records and separately authorized business actions.</footer>
  </main>
</div></body></html>`;
}

module.exports = { operatorPage };
