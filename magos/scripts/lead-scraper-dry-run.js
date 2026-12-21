'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { preview } = require('../scraper/lead-scraper-dry-run');
const MAX_BYTES = 8 * 1024 * 1024;
try {
  if (process.argv.length !== 3 || path.extname(process.argv[2]).toLowerCase() !== '.json') {
    throw new Error('USAGE: node magos/scripts/lead-scraper-dry-run.js <synthetic-fixture.json>');
  }
  const file = fs.openSync(process.argv[2], 'r');
  try {
    const stat = fs.fstatSync(file);
    if (!stat.isFile() || stat.size > MAX_BYTES) throw new Error('INVALID_FIXTURE_FILE');
    const data = fs.readFileSync(file);
    if (data.length > MAX_BYTES) throw new Error('INVALID_FIXTURE_FILE');
    const report = preview(JSON.parse(data.toString('utf8')));
    console.log(JSON.stringify(report,null,2));
  } finally { fs.closeSync(file); }
} catch {
  // Do not print untrusted provider contents, paths or parsed field values.
  console.error('BLOCKED: invalid, incomplete or non-synthetic fixture; no actions performed.');
  process.exitCode = 1;
}
