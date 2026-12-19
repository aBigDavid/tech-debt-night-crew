import { loadCheckpoint, saveCheckpoint } from './checkpoint.js';
import { scout, fixer, gatekeeper, defaultRunCommand } from './agents.js';

export async function runCrew({ config, logger, deps = {} }) {
  // Load checkpoint
  const checkpoint = loadCheckpoint(config.checkpointFile);
  // Persist a checkpoint immediately so even a death on issue #1 is resumable
  // and distinguishable from "never started".
  if (!checkpoint.startedAt) checkpoint.startedAt = new Date().toISOString();
  saveCheckpoint(config.checkpointFile, checkpoint);
  logger.log("crew.start", { pid: process.pid, checkpointFile: config.checkpointFile });
  
  // Get scout queue
  const issues = await scout({ config, logger, deps: { ...deps, fetchIssues: deps.fetchIssues || null, rankIssues: deps.rankIssues || null } });
  
  const results = [];
  
  // Process each issue up to maxIssues
  for (let i = 0; i < Math.min(issues.length, config.maxIssues); i++) {
    const issue = issues[i];
    
    if (checkpoint.done && checkpoint.done[issue.key]) {
      logger.log("crew.skip-done", { issue: issue.key });
      results.push({ status: "already-done", issue: issue.key });
      continue;
    }
    
    // Run fixer
    const result = await fixer({ issue, config, logger, deps: { ...deps, runCommand: deps.runCommand || defaultRunCommand } });
    
    // Record checkpoint
    if (!checkpoint.done) {
      checkpoint.done = {};
    }
    checkpoint.done[issue.key] = {
      status: result.status,
      at: new Date().toISOString()
    };
    
    // Save checkpoint after every issue
    saveCheckpoint(config.checkpointFile, checkpoint);
    
    logger.log("crew.issue-done", { issue: issue.key, status: result.status });
    
    // Wait between issues (not after the last one: that only pads the clock)
    if (config.issueDelayMs > 0 && i < Math.min(issues.length, config.maxIssues) - 1) {
      await new Promise(resolve => setTimeout(resolve, config.issueDelayMs));
    }
    
    results.push(result);
  }
  
  // Run gatekeeper
  const gateResult = await gatekeeper({ results, config, logger, deps: { ...deps, fetchQualityGate: deps.fetchQualityGate || null } });
  
  logger.log("crew.complete", { resultsCount: results.length, gate: gateResult.gate });
  
  return { results, gate: gateResult.gate };
}

export async function omegaNarration({ config, logger, deps }) {
  const runCommand = (deps && deps.runCommand) || defaultRunCommand;
  
  try {
    const result = runCommand(config.omegaCmd, [
      "agents", "run",
      "Reply with 3 short bullet points summarizing a night shift. No tools.",
      "--no-browser",
      "--approval", "deny",
      "--max-turns", "2",
      "--timeout-ms", "300000"
    ]);
    
    logger.log("omega.narration", { ok: result.ok });
    
    return result.ok ? result.stdout : "";
  } catch (error) {
    logger.log("omega.narration.failed", { message: error.message });
    return "";
  }
}