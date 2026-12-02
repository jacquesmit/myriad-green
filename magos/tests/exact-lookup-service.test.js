'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ExactLookupService } = require('../adapters/exact-lookup-service');

function fakeStore(rows = {}) {
  return {
    async findByKey(sheet, key, value) {
      const row = rows[sheet + '|' + key + '|' + value];
      return row ? { object: row } : null;
    }
  };
}

test('canonical entity lookups use the real authoritative tabs and exact keys', async () => {
  const service = new ExactLookupService({
    stores: {
      crm: fakeStore({
        'Jobs_Opportunities|job_id|JOB-1': { job_id: 'JOB-1' }
      }),
      commercial: fakeStore(),
      supplier: fakeStore()
    }
  });

  const found = await service.findEntityByCanonicalId('Job', 'JOB-1');
  assert.equal(found.job_id, 'JOB-1');
});

test('supplier quote number resolves through Supplier_Quotes exact reference', async () => {
  const service = new ExactLookupService({
    stores: {
      crm: fakeStore(),
      commercial: fakeStore(),
      supplier: fakeStore({
        'Supplier_Quotes|supplier_quote_number|QU187355': {
          supplier_quote_id: 'SQT-1',
          supplier_id: 'SUP-WATERSPOT-CENTURION',
          supplier_quote_number: 'QU187355'
        }
      })
    }
  });

  const found = await service.findByDocumentNumber('SUPPLIER_QUOTE', 'QU187355');
  assert.equal(found.length, 1);
  assert.equal(found[0].canonical_ids.supplier_id, 'SUP-WATERSPOT-CENTURION');
});

test('evidence lookup uses immutable Drive file ID', async () => {
  const service = new ExactLookupService({
    stores: {
      crm: fakeStore({
        'Evidence_Index|drive_file_id|FILE-1': {
          evidence_index_id: 'EVI-DRIVE-FILE-1',
          drive_file_id: 'FILE-1'
        }
      }),
      commercial: fakeStore(),
      supplier: fakeStore()
    }
  });

  const found = await service.findEvidenceByDriveFileId('FILE-1');
  assert.equal(found.evidence_index_id, 'EVI-DRIVE-FILE-1');
});

function lookupWith({ crm = fakeStore(), commercial = fakeStore() } = {}) {
  return new ExactLookupService({ stores: { crm, commercial, supplier: fakeStore() } });
}

test('customer quote and invoice resolve by exact document number and canonical ID', async () => {
  const quote = { quote_id: 'QT-1', 'Quote No.': 'Q-001', crm_id: 'CRM-1' };
  const invoice = { invoice_id: 'INV-1', 'Document No.': 'I-001', crm_id: 'CRM-1' };
  const service = lookupWith({ commercial: fakeStore({
    'Quotes|Quote No.|Q-001': quote,
    'Quotes|quote_id|QT-1': quote,
    'Invoices|Document No.|I-001': invoice,
    'Invoices|invoice_id|INV-1': invoice
  }) });
  assert.deepEqual(await service.findQuoteByNumber('Q-001'), quote);
  assert.deepEqual(await service.findInvoiceByDocumentNo('I-001'), invoice);
  assert.deepEqual(await service.findEntityByCanonicalId('Quote', 'QT-1'), quote);
  assert.deepEqual(await service.findEntityByCanonicalId('Invoice', 'INV-1'), invoice);
  assert.equal(await service.findQuoteByNumber('Q-999'), null);
  assert.equal(await service.findInvoiceByDocumentNo('I-999'), null);
});

test('matching phone variants and normalized email on one physical row produce one candidate', async () => {
  const row = { crm_id: 'CRM-1', phone: '0821234567', email: 'fixture@example.invalid' };
  const service = lookupWith({ crm: {
    async findByKey(sheet, key, value) {
      return sheet === 'CRM_Master' && row[key] === value ? { rowNumber: 2, object: row } : null;
    }
  } });
  const result = await service.findCrmCandidatesByIdentity({ phone: '+27 82 123 4567', email: ' FIXTURE@EXAMPLE.INVALID ' });
  assert.equal(result.length, 1);
  assert.equal(result[0].crm_id, 'CRM-1');
  assert.deepEqual(result[0].matched_by, ['PHONE:phone', 'EMAIL:email']);
});

test('same canonical CRM ID on two matching physical rows fails closed', async () => {
  const rows = [
    { crm_id: 'CRM-1', phone: '0821234567' },
    { crm_id: 'CRM-1', email: 'fixture@example.invalid' }
  ];
  const service = lookupWith({ crm: {
    async findByKey(sheet, key, value) {
      const index = rows.findIndex(row => row[key] === value);
      return index < 0 ? null : { rowNumber: index + 2, object: rows[index] };
    }
  } });
  await assert.rejects(service.findCrmCandidatesByIdentity({ phone: '0821234567', email: 'fixture@example.invalid' }), { code: 'AMBIGUOUS_EXACT_LOOKUP' });
});

test('duplicate commercial reference is not treated as a missing document', async () => {
  const service = lookupWith({ commercial: { async findByKey() { throw new Error('Duplicate key Quote No.=Q-001 on Quotes rows 2,3'); } } });
  await assert.rejects(service.findQuoteByNumber('Q-001'), { code: 'AMBIGUOUS_EXACT_LOOKUP' });
});

test('missing lookup header is a schema failure, not a missing invoice', async () => {
  const service = lookupWith({ commercial: { async findByKey() { throw new Error('Missing header Document No. on Invoices'); } } });
  await assert.rejects(service.findInvoiceByDocumentNo('I-001'), { code: 'LOOKUP_SCHEMA_MISMATCH' });
});

test('provider failure propagates instead of becoming a missing quote', async () => {
  const outage = Object.assign(new Error('provider unavailable'), { code: 'ETIMEDOUT' });
  const service = lookupWith({ commercial: { async findByKey() { throw outage; } } });
  await assert.rejects(service.findQuoteByNumber('Q-001'), error => error === outage);
});
