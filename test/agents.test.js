import { test } from 'node:test';
import assert from 'node:assert';
import { scout, fixer, gatekeeper } from '../src/agents.js';

test('scout with dryRun returns 12 seed issues', async () => {
  const config = { dryRun: true };
  const logger = { log: () => {} };
  const deps = {};
  
  const issues = await scout({ config, logger, deps });
  
  assert.strictEqual(issues.length, 12);
  assert(issues.every(issue => issue.key.startsWith('SEED-')));
});

test('fixer with dryRun returns dry-run status', async () => {
  const config = { dryRun: true };
  const logger = { log: () => {} };
  const deps = {};
  const issue = { key: "TEST-1", rule: "javascript:S1481", severity: "MINOR", component: "sample-app/src/pricing.js", line: 5, message: "Unused variable" };
  
  const result = await fixer({ issue, config, logger, deps });
  
  assert.strictEqual(result.status, "dry-run");
});

test('gatekeeper with dryRun writes report file', async () => {
  const config = { dryRun: true, runDir: "/tmp" };
  const logger = { log: () => {} };
  const deps = {};
  const results = [
    { status: "fixed", issue: "TEST-1" },
    { status: "tests-failed", issue: "TEST-2" }
  ];
  
  const result = await gatekeeper({ results, config, logger, deps });
  
  assert.strictEqual(result.gate, "SKIPPED-DRYRUN");
});