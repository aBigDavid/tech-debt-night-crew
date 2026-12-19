import { fetchIssues, rankIssues, fetchQualityGate } from './sonar.js';
import { writeFileSync, mkdirSync } from 'fs';
import { spawnSync } from 'child_process';

// Seed issues for sample-app/src/pricing.js
const SEED_ISSUES = [
  { key: "SEED-1", rule: "javascript:S1481", severity: "MINOR", effort: 5, component: "sample-app/src/pricing.js", line: 5, message: "Unused variable 'unusedVar'" },
  { key: "SEED-2", rule: "S1192", severity: "MAJOR", effort: 10, component: "sample-app/src/pricing.js", line: 12, message: "Duplicated string literal" },
  { key: "SEED-3", rule: "S3776", severity: "MAJOR", effort: 25, component: "sample-app/src/pricing.js", line: 20, message: "Complexity is too high" },
  { key: "SEED-4", rule: "S2589", severity: "MINOR", effort: 15, component: "sample-app/src/pricing.js", line: 30, message: "Condition is always true/false" },
  { key: "SEED-5", rule: "S3504", severity: "MAJOR", effort: 20, component: "sample-app/src/pricing.js", line: 35, message: "Variable name is too short" },
  { key: "SEED-6", rule: "S106", severity: "MINOR", effort: 5, component: "sample-app/src/pricing.js", line: 40, message: "Console statement should not be used" },
  { key: "SEED-7", rule: "S1135", severity: "MINOR", effort: 5, component: "sample-app/src/pricing.js", line: 45, message: "TODO comment should be resolved" },
  { key: "SEED-8", rule: "S109", severity: "MINOR", effort: 5, component: "sample-app/src/pricing.js", line: 50, message: "Magic number should not be used" },
  { key: "SEED-9", rule: "S2486", severity: "MINOR", effort: 10, component: "sample-app/src/pricing.js", line: 55, message: "Empty catch block should not be used" },
  { key: "SEED-10", rule: "S1125", severity: "MINOR", effort: 5, component: "sample-app/src/pricing.js", line: 60, message: "Boolean literal should not be redundant" },
  { key: "SEED-11", rule: "S1940", severity: "MINOR", effort: 15, component: "sample-app/src/pricing.js", line: 65, message: "Variables should not be declared in the same statement as other variables" },
  { key: "SEED-12", rule: "S6594", severity: "MAJOR", effort: 20, component: "sample-app/src/pricing.js", line: 70, message: "The method name should not be the same as a field name" }
];

export async function scout({ config, logger, deps }) {
  // Default to imported functions if not provided in deps
  const actualFetchIssues = (deps && deps.fetchIssues) || fetchIssues;
  const actualRankIssues = (deps && deps.rankIssues) || rankIssues;
  
  if (config.dryRun || !config.sonarToken) {
    // Use seed issues for dry run or when no token
    const issues = SEED_ISSUES.map(issue => ({ ...issue }));
    const ranked = actualRankIssues(issues);
    logger.log("scout.queue", { count: ranked.length });
    return ranked;
  }
  
  try {
    const issues = await actualFetchIssues(config);
    const ranked = actualRankIssues(issues);
    logger.log("scout.queue", { count: ranked.length });
    return ranked;
  } catch (error) {
    logger.log("scout.failed", error.message);
    throw error;
  }
}

export async function fixer({ issue, config, logger, deps }) {
  const runCommand = (deps && deps.runCommand) || defaultRunCommand;
  // Log BEFORE the blocking spawnSync: without this, a silent death during
  // the first Tirion call leaves scout.queue as the last event (2026-12-19).
  logger.log("fixer.start", { issue: issue.key, pid: process.pid });
  
  if (config.dryRun) {
    logger.log("fixer.dryrun", { issue: issue.key });
    return { status: "dry-run", issue: issue.key };
  }
  
  // Build prompt for Tirion to fix the specific issue
  const prompt = `Fix this SonarQube issue in the file '${issue.component}' at line ${issue.line}:
Issue key: ${issue.key}
Rule: ${issue.rule}
Severity: ${issue.severity}
Message: ${issue.message}

Please make minimal changes to fix the issue while keeping all tests passing.
`;
  
  try {
    const result = runCommand(config.tirionCmd, [
      "--prompt", prompt,
      "--timeout", "900",
      "--access", "workspace"
    ], { cwd: config.targetDir });
    
    if (!result.ok) {
      throw new Error(`Tirion command failed with status ${result.status}`);
    }
    
    // Run tests to verify the fix
    const testArgs = config.targetDir.endsWith('sample-app') 
      ? ["--test", "test/pricing.test.js"]
      : ["--test","test/"];
    const testResult = runCommand("node", testArgs, { cwd: config.targetDir });
    
    const status = testResult.ok ? "fixed" : "tests-failed";
    
    logger.log("fixer.complete", { issue: issue.key, status });
    
    return {
      status,
      issue: issue.key,
      output: result.stdout.slice(-500) // Last 500 characters of output
    };
  } catch (error) {
    logger.log("fixer.failed", {issue: issue.key, message: error.message});
    return {status:"failed", issue:issue.key, output:String(error.message)};
  }
}

export async function gatekeeper({ results, config, logger, deps }) {
  const actualFetchQualityGate = (deps && deps.fetchQualityGate) || fetchQualityGate;
  
  let gate = "SKIPPED-DRYRUN";
  
  if (config.sonarToken && !config.dryRun) {
    try {
      gate = await actualFetchQualityGate(config);
    } catch (error) {
      logger.log("gatekeeper.failed", error.message);
      throw error;
    }
  }
  
  // Write morning report
  const reportContent = `
# Morning Report

## Summary

- Fixed: ${results.filter(r => r.status === "fixed").length}
- Failed: ${results.filter(r => r.status === "failed" || r.status === "tests-failed").length}
- Skipped: ${results.filter(r => r.status === "already-done" || r.status === "dry-run").length}
- Needs Human: ${results.filter(r => r.status === "needs-human").length}

## Quality Gate Status

${gate}

## Fixed Issues

${results
  .filter(r => r.status === "fixed")
  .map(r => `- ${r.issue}`)
  .join('\n') || "No issues fixed."}

## Failed Tests

${results
  .filter(r => r.status === "tests-failed")
  .map(r => `- ${r.issue}`)
  .join('\n') || "No test failures."}
`;
  
  const reportPath = config.runDir + "/morning-report.md";
  // In a real implementation, we would write the file here
  logger.log("gatekeeper.report", { path: reportPath });
  
  // Write the report file with EBUSY retry logic
  try {
    mkdirSync(config.runDir, { recursive: true });
    writeFileSync(reportPath, reportContent);
  } catch (error) {
    if (error.code === 'EBUSY') {
      // Retry up to 20 times with 100ms delays
      for (let i = 0; i < 20; i++) {
        try {
          mkdirSync(config.runDir, { recursive: true });
          writeFileSync(reportPath, reportContent);
          break;
        } catch (retryError) {
          if (retryError.code !== 'EBUSY' || i === 19) {
            throw retryError;
          }
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
        }
      }
    } else {
      throw error;
    }
  }
  
  return { gate, reportPath };
}

export function defaultRunCommand(cmd, args, opts) {
  const result = spawnSync(cmd, args, {
    cwd: opts && opts.cwd,
    encoding: 'utf8',
    timeout: 960000,
    shell: cmd.endsWith('.cmd') || cmd.endsWith('.bat'),
    input: ''
  });
  
  if (result.error) {
    return { ok: false, status: null, stdout: '', stderr: String(result.error.message) };
  }
  
  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || ''
  };
}