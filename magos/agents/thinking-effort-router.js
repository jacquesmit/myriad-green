'use strict';

// Recommendation only. Never grants execution authority or changes ChatGPT UI.
const POLICY_VERSION = '1.0.0';
const LEVELS = ['instant', 'medium', 'high'];
const LOW = new Set(['formatting','simple_question','translation','simple_calculation']);
const MEDIUM = new Set(['crm_read','quote_draft','invoice_draft','routine_admin','summarization','follow_up_draft']);
const HIGH = new Set(['architecture','code_change','debugging','regression_test','integration','data_reconciliation','security','deployment','financial_reconciliation','governance','customer_identity_resolution']);
const FLAGS = ['production_write','financial_commitment','ambiguous_identity','missing_evidence','cross_system','security_sensitive','prior_failure','irreversible_action'];
function recommendThinkingEffort(input = {}) {
  const task = input && typeof input === 'object' ? input : {};
  const kind = typeof task.task_type === 'string' ? task.task_type.trim().toLowerCase() : '';
  const flags = FLAGS.filter(key => task[key] === true);
  const invalid = FLAGS.filter(key => task[key] !== undefined && typeof task[key] !== 'boolean');
  let effort, reason;
  if (invalid.length || flags.length || HIGH.has(kind) || (!LOW.has(kind) && !MEDIUM.has(kind))) {
    effort = 'high';
    reason = invalid.length ? 'INVALID_RISK_METADATA' : flags.length ? 'RISK_ESCALATION' : HIGH.has(kind) ? 'COMPLEX_TASK' : 'UNKNOWN_TASK_TYPE';
  } else if (MEDIUM.has(kind)) { effort = 'medium'; reason = 'ROUTINE_BUSINESS_TASK'; }
  else { effort = 'instant'; reason = 'SIMPLE_TASK'; }
  const requested = typeof task.minimum_effort === 'string' ? task.minimum_effort.toLowerCase() : '';
  if (LEVELS.indexOf(requested) > LEVELS.indexOf(effort)) { effort = requested; reason = 'OPERATOR_ESCALATION'; }
  const available = Array.isArray(task.available_efforts) ? task.available_efforts.filter(x => LEVELS.includes(x)) : null;
  const selectable = available === null ? null : available.includes(effort) ? effort : LEVELS.slice(LEVELS.indexOf(effort)+1).find(x => available.includes(x)) || null;
  return {policy_version: POLICY_VERSION, task_type: kind || 'unknown', recommended_effort: effort,
    reason_code: reason, risk_flags: flags, invalid_metadata: invalid,
    selectable_effort: selectable, selection_status: available === null ? 'AVAILABILITY_UNKNOWN' : selectable ? 'RECOMMENDATION_AVAILABLE' : 'REQUIRED_EFFORT_UNAVAILABLE',
    mode: 'RECOMMENDATION_ONLY', grants_execution_authority: false};
}
module.exports = { recommendThinkingEffort, POLICY_VERSION };
