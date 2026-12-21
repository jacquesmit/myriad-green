'use strict';

// Deliberately offline. No provider client, CRM adapter, writer, runtime route,
// scheduler, credentials, contact action, approval token or commit mode.
const { createHash } = require('node:crypto');
const { classifyCrmProvenance, assessInboundEvent } = require('../processor/lead-provenance');

const SCHEMA = 'MAGOS_LEAD_SCRAPER_FIXTURE_V1';
const CONTEXT = Object.freeze({ tenant: 'MYRIAD_GREEN', jurisdiction: 'ZA', branch: 'GAUTENG' });
const PHONE_FIELDS = ['phone', 'preferred_call_number', 'whatsapp_number',
  'preferred_whatsapp_number', 'website_mobile_numbers', 'website_phone_numbers',
  'website_landline_numbers', 'website_whatsapp_number'];
const EMAIL_FIELDS = ['email', 'preferred_email'];
const HEADERS = Object.freeze(['crm_id', 'company_id', 'contact_id', 'company', 'address',
  'website', 'final_url', ...PHONE_FIELDS, ...EMAIL_FIELDS, 'lead_direction',
  'record_origin', 'acquisition_source', 'first_contact_channel', 'source_query',
  'google_maps_link', 'source_message_id', 'source_evidence', 'do_not_contact']);
const MAX_RECORDS = 5000;
const str = (v) => typeof v === 'string' ? v.trim() : '';
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const requireThat = (condition, code) => { if (!condition) throw new Error(code); };
const exactKeys = (obj, keys, code) => requireThat(plain(obj) && Object.keys(obj).every(k => keys.includes(k)), code);
const syntheticPlace = (v) => typeof v === 'string' && /^SYNTHETIC_[A-Z0-9_-]{1,100}$/.test(v);
const safeText = (v, max = 500) => typeof v === 'string' &&
  v.length <= max && !/[\u0000-\u001f\u007f]/.test(v);
const hash = (s) => createHash('sha256').update(s).digest('hex');
const keyFor = (id) => 'PREVIEW-' + hash('MAGOS|OUTBOUND|GOOGLE_PLACES|' + id);
const split = (v) => str(v).split(/[;,|\n]+/).map(s => s.trim()).filter(Boolean);

function normalizePhone(v) {
  const t = str(v);
  if (!t || !/^\+?[\d ()-]+$/.test(t)) return '';
  let digits = t.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (/^0[1-9]\d{8}$/.test(digits)) digits = '27' + digits.slice(1);
  return /^27[1-9]\d{8}$/.test(digits) ? '+' + digits : '';
}
function normalizeEmail(v) {
  const t = str(v).toLowerCase();
  return /^[^\s@,;|]+@[^\s@,;|]+\.[^\s@,;|]+$/.test(t) ? t : '';
}
function normalizeHost(v) {
  try {
    const t = str(v);
    if (!t || !/^(?:https?:\/\/)?[^\s]+$/i.test(t)) return '';
    const url = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        !url.hostname.includes('.')) return '';
    return url.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  } catch { return ''; }
}
function fold(v) {
  return str(v).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
// Place IDs and historical Maps feature IDs are different namespaces. Never
// assume a feature token is equivalent to a Place ID without an explicit link.
function mapKeys(v) {
  if (!str(v)) return [];
  try {
    const u = new URL(str(v));
    if (u.protocol !== 'https:' || u.username || u.password || u.port ||
        !['google.com', 'www.google.com', 'maps.google.com', 'google.co.za',
          'www.google.co.za', 'maps.google.co.za'].includes(u.hostname)) return [];
    if (!/^\/maps(?:\/|$)/.test(u.pathname) && !u.hostname.startsWith('maps.')) return [];
    const identifiers = new Set();
    const place = (val) => { if (/^[A-Za-z0-9_-]{1,300}$/.test(val || '')) identifiers.add('PLACE:' + val); };
    for (const p of ['query_place_id', 'place_id']) for (const val of u.searchParams.getAll(p)) place(val);
    for (const q of u.searchParams.getAll('q')) if (q.startsWith('place_id:')) place(q.slice(9));
    let path;
    try { path = decodeURIComponent(u.pathname); } catch { return []; }
    for (const match of path.matchAll(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)(?=[!\/]|$)/ig)) {
      identifiers.add('FEATURE:' + match[1].toLowerCase());
    }
    return [...identifiers].sort();
  } catch { return []; }
}
function sourceKeysForCrm(row) {
  const result = new Set(mapKeys(row.google_maps_link));
  // Only a namespaced provider message ID is authoritative, not arbitrary IDs.
  const id = /^GOOGLE_PLACES:([A-Za-z0-9_-]{1,300})$/.exec(str(row.source_message_id))?.[1];
  if (id) result.add('PLACE:' + id);
  return [...result].sort();
}
function hasConflictingSource(keys) {
  return keys.filter(k => k.startsWith('PLACE:')).length > 1 ||
    keys.filter(k => k.startsWith('FEATURE:')).length > 1;
}
function identity(row) {
  const keys = new Set();
  for (const field of PHONE_FIELDS) for (const val of split(row[field])) {
    const normalized = normalizePhone(val); if (normalized) keys.add('PHONE:' + normalized);
  }
  for (const field of EMAIL_FIELDS) for (const val of split(row[field])) {
    const normalized = normalizeEmail(val); if (normalized) keys.add('EMAIL:' + normalized);
  }
  for (const field of ['website', 'final_url']) {
    const host = normalizeHost(row[field]); if (host) keys.add('DOMAIN:' + host);
  }
  const name = fold(row.company), address = fold(row.address);
  if (name && address) keys.add('NAME_ADDRESS:' + JSON.stringify([name, address]));
  return [...keys].sort();
}
function add(index, keys, value) {
  for (const k of keys) {
    if (!index.has(k)) index.set(k, new Set());
    index.get(k).add(value);
  }
}
function matches(index, keys) {
  const found = new Set();
  for (const k of keys) for (const v of index.get(k) || []) found.add(v);
  return found;
}
function dnc(v) {
  return v === true || v === 1 || ['TRUE', 'YES', '1'].includes(str(v).toUpperCase());
}
function readSnapshot(snapshot) {
  exactKeys(snapshot, ['sheet', 'coverage', 'row_count', 'headers', 'rows'], 'INVALID_SNAPSHOT');
  requireThat(snapshot.sheet === 'CRM_Master' && snapshot.coverage === 'COMPLETE_SYNTHETIC_FIXTURE',
    'SNAPSHOT_COVERAGE_NOT_CONFIRMED');
  requireThat(Array.isArray(snapshot.headers) && new Set(snapshot.headers).size === snapshot.headers.length &&
    snapshot.headers.every(k => safeText(k, 120) && k.length > 0) &&
    HEADERS.every(k => snapshot.headers.includes(k)), 'SNAPSHOT_HEADERS_MISSING_OR_DUPLICATE');
  requireThat(Array.isArray(snapshot.rows) && snapshot.rows.length === snapshot.row_count &&
    snapshot.rows.length <= MAX_RECORDS, 'SNAPSHOT_ROW_COUNT_MISMATCH');
  const sourceIndex = new Map(), identityIndex = new Map(), canonicalIndex = new Map(), rows = [];
  let legacyMappingGap = 0;
  snapshot.rows.forEach((row, i) => {
    requireThat(plain(row) && Object.keys(row).every(k => snapshot.headers.includes(k) &&
      (safeText(row[k], 4096) || typeof row[k] === 'boolean' || Number.isFinite(row[k]) || row[k] === null)),
    'MALFORMED_SYNTHETIC_CRM_ROW');
    requireThat(row.crm_id === undefined || row.crm_id === null || row.crm_id === '' ||
      (typeof row.crm_id === 'string' && /^CRM-SYNTHETIC-[A-Z0-9_-]+$/.test(row.crm_id)),
      'NON_SYNTHETIC_CRM_ID');
    const sources = sourceKeysForCrm(row);
    const provenance = classifyCrmProvenance(row).kind;
    // Any legacy outbound row without a consistent Place ID defeats a claim of
    // complete cross-namespace deduplication for an otherwise unmatched record.
    if (['OUTBOUND_PROSPECT', 'CONVERTED_OUTBOUND', 'PROVENANCE_REVIEW'].includes(provenance) &&
        (str(row.source_query) || str(row.google_maps_link) || str(row.lead_direction).toUpperCase() === 'OUTBOUND') &&
        (!sources.some(k => k.startsWith('PLACE:')) || hasConflictingSource(sources))) legacyMappingGap++;
    rows.push({ provenance, conflict: hasConflictingSource(sources), dnc: dnc(row.do_not_contact), canonicalConflict: false, missingCanonical: !str(row.crm_id),
      dncUnknown: !(dnc(row.do_not_contact) || row.do_not_contact === false || row.do_not_contact === 0 ||
        ['FALSE','NO','0'].includes(str(row.do_not_contact).toUpperCase())) });
    if (str(row.crm_id)) add(canonicalIndex, [row.crm_id], i);
    add(sourceIndex, sources, i);
    add(identityIndex, identity(row), i);
  });
  for (const matches of canonicalIndex.values()) if (matches.size > 1) {
    for (const i of matches) rows[i].canonicalConflict = true;
  }
  return { rows, sourceIndex, identityIndex, legacyMappingGap };
}
function collect(searches) {
  requireThat(Array.isArray(searches) && searches.length > 0 && searches.length <= 50, 'INVALID_SEARCH_FIXTURES');
  const places = new Map();
  let observations = 0;
  for (const search of searches) {
    exactKeys(search, ['query', 'pages'], 'INVALID_QUERY_FIXTURE');
    requireThat(safeText(search.query) && str(search.query), 'INVALID_QUERY');
    requireThat(Array.isArray(search.pages) && search.pages.length > 0 && search.pages.length <= 10, 'INVALID_PAGE_COUNT');
    let expected = '';
    const seenTokens = new Set();
    for (const page of search.pages) {
      exactKeys(page, ['request_page_token', 'response'], 'INVALID_PAGE');
      requireThat(page.request_page_token === expected && !seenTokens.has(expected), 'BROKEN_PAGE_CHAIN');
      seenTokens.add(expected);
      const response = page.response;
      exactKeys(response, ['places', 'nextPageToken'], 'INVALID_PROVIDER_FIXTURE');
      requireThat(Array.isArray(response.places) && response.places.length <= 20, 'INVALID_PROVIDER_PLACES');
      for (const p of response.places) {
        // IDs-only response, optional synthetic Maps URI used solely to test
        // migration from historical feature links. No place contact/detail data.
        exactKeys(p, ['id', 'name', 'googleMapsUri'], 'UNSUPPORTED_PROVIDER_FIELD');
        requireThat(syntheticPlace(p.id) && (!Object.hasOwn(p, 'name') || p.name === 'places/' + p.id),
          'INVALID_SYNTHETIC_PLACE_ID');
        requireThat(!Object.hasOwn(p, 'googleMapsUri') || safeText(p.googleMapsUri, 4096), 'INVALID_MAPS_URI');
        requireThat(++observations <= MAX_RECORDS, 'OBSERVATION_LIMIT');
        const group = places.get(p.id) || { id: p.id, sources: new Set(['PLACE:' + p.id]), queries: new Set(), count: 0, badUri: false };
        group.count++;
        group.queries.add(str(search.query));
        const refs = mapKeys(p.googleMapsUri);
        if (p.googleMapsUri && !refs.length) group.badUri = true;
        for (const k of refs) group.sources.add(k);
        places.set(p.id, group);
      }
      expected = response.nextPageToken === undefined ? '' : response.nextPageToken;
      requireThat(safeText(expected, 1000) && (!expected || !seenTokens.has(expected)), 'INVALID_NEXT_PAGE_TOKEN');
    }
    requireThat(expected === '', 'INCOMPLETE_PAGE_CHAIN');
  }
  // An empty response for an explicitly complete query is valid; no invented candidates.
  return { places, observations };
}
function validateEvidence(evidence, places) {
  requireThat(Array.isArray(evidence) && evidence.length <= MAX_RECORDS, 'INVALID_INDEPENDENT_EVIDENCE');
  const grouped = new Map();
  for (const e of evidence) {
    exactKeys(e, ['place_id', 'company', 'address', 'phone', 'email', 'website', 'source_ref'],
      'INVALID_INDEPENDENT_EVIDENCE');
    requireThat(syntheticPlace(e.place_id) && places.has(e.place_id) &&
      safeText(e.company) && safeText(e.address) &&
      /^fixture:\/\/[A-Za-z0-9/_-]+$/.test(e.source_ref || '') &&
      ['phone', 'email', 'website'].every(k => !Object.hasOwn(e, k) || safeText(e[k])),
    'UNVERIFIED_OR_NON_SYNTHETIC_EVIDENCE');
    const entries = grouped.get(e.place_id) || [];
    entries.push(e);
    grouped.set(e.place_id, entries);
  }
  return grouped;
}

function preview(input) {
  exactKeys(input, ['schema_version', 'mode', 'context', 'snapshot', 'searches', 'evidence'], 'INVALID_DRY_RUN_INPUT');
  requireThat(input.schema_version === SCHEMA && input.mode === 'SYNTHETIC_ONLY', 'SYNTHETIC_DRY_RUN_REQUIRED');
  exactKeys(input.context, Object.keys(CONTEXT), 'INVALID_CONTEXT');
  requireThat(Object.entries(CONTEXT).every(([k, v]) => input.context[k] === v), 'CONTEXT_MISMATCH');
  const snapshot = readSnapshot(input.snapshot);
  const { places, observations } = collect(input.searches);
  const evidence = validateEvidence(input.evidence, places);
  const batchIdentity = new Map(), batchSource = new Map();
  for (const group of places.values()) {
    const records = evidence.get(group.id) || [];
    group.identity = [...new Set(records.flatMap(identity))].sort();
    add(batchIdentity, group.identity, group.id);
    add(batchSource, group.sources, group.id);
  }
  const counts = { CANDIDATE_FOR_APPROVAL: 0, EXISTING_SOURCE: 0, REVIEW_REQUIRED: 0, SUPPRESSED_DNC: 0 };
  const decisions = [];
  for (const group of [...places.values()].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) {
    const source = matches(snapshot.sourceIndex, group.sources);
    const identityMatches = matches(snapshot.identityIndex, group.identity);
    const allMatches = new Set([...source, ...identityMatches]);
    const peerSource = matches(batchSource, group.sources);
    const peers = matches(batchIdentity, group.identity);
    const records = evidence.get(group.id) || [];
    const reasons = [];
    if (group.badUri || hasConflictingSource([...group.sources]) || peerSource.size > 1)
      reasons.push('CONFLICTING_PROVIDER_REFERENCE');
    if (!records.length) reasons.push('MISSING_INDEPENDENT_BUSINESS_EVIDENCE');
    if (records.length > 1) reasons.push('MULTIPLE_INDEPENDENT_EVIDENCE_RECORDS');
    if (records.length === 1 && (!str(records[0].company) || !str(records[0].address) || !group.identity.length))
      reasons.push('INSUFFICIENT_BUSINESS_IDENTITY');
    if (records.length === 1 && [['phone',normalizePhone],['email',normalizeEmail],['website',normalizeHost]]
      .some(([field,normalize]) => str(records[0][field]) && !normalize(records[0][field])))
      reasons.push('INVALID_INDEPENDENT_CONTACT_EVIDENCE');
    if (peers.size > 1) reasons.push('SHARED_IDENTITY_WITHIN_BATCH');
    if (source.size > 1) reasons.push('MULTIPLE_EXISTING_SOURCE_MATCHES');
    if ([...source].some(i => snapshot.rows[i].conflict || snapshot.rows[i].provenance !== 'OUTBOUND_PROSPECT'))
      reasons.push('EXISTING_SOURCE_PROVENANCE_REVIEW');
    if ([...allMatches].some(i => snapshot.rows[i].missingCanonical)) reasons.push('MISSING_CANONICAL_CRM_ID');
    if ([...allMatches].some(i => snapshot.rows[i].dncUnknown)) reasons.push('EXISTING_DNC_STATE_UNKNOWN');
    if ([...allMatches].some(i => snapshot.rows[i].canonicalConflict)) reasons.push('REPEATED_CANONICAL_CRM_ID');
    if ([...identityMatches].some(i => !source.has(i))) reasons.push('POSSIBLE_EXISTING_IDENTITY_MATCH');
    if (!source.size && snapshot.legacyMappingGap) reasons.push('UNRESOLVED_LEGACY_PLACE_ID_MAPPING');

    // Reuse the real lead provenance classification and enforce the existing
    // inbound exclusion. This is a preview label, not an executable envelope.
    const labels = { lead_direction:'OUTBOUND', record_origin:'SCRAPER',
      acquisition_source:'OUTBOUND_PROSPECTING', first_contact_channel:'GOOGLE_PLACES' };
    requireThat(classifyCrmProvenance(labels).kind === 'OUTBOUND_PROSPECT' &&
      !assessInboundEvent({source:'GOOGLE_PLACES', payload:{lead: labels}}).allowed,
    'MAGOS_PROVENANCE_GUARD_REGRESSION');

    let status;
    if ([...allMatches].some(i => snapshot.rows[i].dnc)) {
      status = 'SUPPRESSED_DNC'; reasons.unshift('DO_NOT_CONTACT_MATCH');
    } else if (reasons.length) status = 'REVIEW_REQUIRED';
    else if (source.size === 1) { status = 'EXISTING_SOURCE'; reasons.push('EXACT_EXISTING_PROVIDER_REFERENCE'); }
    else { status = 'CANDIDATE_FOR_APPROVAL'; reasons.push('NO_MATCH_IN_SYNTHETIC_FIXTURE'); }

    counts[status]++;
    decisions.push({ preview_key: keyFor(group.id), status, reasons,
      observation_count: group.count, distinct_query_count: group.queries.size,
      exact_source_matches: source.size, possible_identity_matches: identityMatches.size,
      approval_required: true, authoritative_write_allowed: false, outreach_allowed: false });
  }
  return { schema_version:'MAGOS_LEAD_SCRAPER_PREVIEW_V1', mode:'SYNTHETIC_ONLY',
    context:{...CONTEXT}, snapshot_rows:snapshot.rows.length,
    legacy_mapping_gap_rows:snapshot.legacyMappingGap, observations,
    unique_place_ids:places.size, repeat_observations:observations-places.size,
    counts, decisions, prospect_classification: { lead_direction:'OUTBOUND', record_origin:'SCRAPER',
      acquisition_source:'OUTBOUND_PROSPECTING', first_contact_channel:'GOOGLE_PLACES' },
    production_ready:false, writes:0, provider_calls:0,
    outreach_actions:0, side_effects:false, approval_required:true,
    note:'Synthetic preview only. No import, approval, durable replay receipt or outreach authority.' };
}
module.exports = { SCHEMA, CONTEXT, HEADERS, preview, mapKeys, normalizePhone, normalizeEmail, normalizeHost, keyFor };
