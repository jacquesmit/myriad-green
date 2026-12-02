'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { recommendThinkingEffort: route } = require('../agents/thinking-effort-router');
test('routine and simple requests use proportional effort', () => {
  assert.equal(route({task_type:'formatting'}).recommended_effort,'instant');
  assert.equal(route({task_type:'quote_draft'}).recommended_effort,'medium');
  assert.equal(route({task_type:'invoice_draft'}).recommended_effort,'medium');
});
test('development and high risk work use high effort', () => {
  for (const task_type of ['architecture','debugging','integration','deployment','customer_identity_resolution'])
    assert.equal(route({task_type}).recommended_effort,'high');
  for (const flag of ['production_write','financial_commitment','ambiguous_identity','missing_evidence','cross_system','security_sensitive','prior_failure','irreversible_action'])
    assert.equal(route({task_type:'formatting',[flag]:true}).recommended_effort,'high');
});
test('unknown tasks and malformed risk metadata escalate', () => {
  assert.equal(route().recommended_effort,'high');
  assert.equal(route({task_type:'crm_read',cross_system:'false'}).reason_code,'INVALID_RISK_METADATA');
});
test('operator cannot downgrade and unavailable effort is explicit', () => {
  assert.equal(route({task_type:'debugging',minimum_effort:'instant'}).recommended_effort,'high');
  assert.equal(route({task_type:'formatting',minimum_effort:'high'}).recommended_effort,'high');
  assert.equal(route({task_type:'debugging',available_efforts:['instant','medium']}).selection_status,'REQUIRED_EFFORT_UNAVAILABLE');
  assert.equal(route({task_type:'formatting',available_efforts:['medium']}).selectable_effort,'medium');
  assert.equal(route({task_type:'debugging'}).grants_execution_authority,false);
});
