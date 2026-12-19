#!/usr/bin/env node

import { loadConfig } from './config.js';
import { runCrew, omegaNarration } from './orchestrator.js';
import { createLogger } from './logger.js';

// Parse argv
const args = process.argv.slice(2);
let command = "run";
let dryRun = false;
let maxIssues = null;
let issueDelayMs = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--dry-run") {
    dryRun = true;
  } else if (args[i] === "--max-issues" && i + 1 < args.length) {
    maxIssues = parseInt(args[i + 1]);
    i++;
  } else if (args[i] === "--delay-ms" && i + 1 < args.length) {
    issueDelayMs = parseInt(args[i + 1]);
    i++;
  } else if (args[i] === "run") {
    command = "run";
  }
}

// Set environment variables based on parsed arguments
if (dryRun) {
  process.env.DRY_RUN = "1";
}
if (maxIssues !== null) { process.env.MAX_ISSUES = maxIssues.toString(); }
if (issueDelayMs !== null) { process.env.ISSUE_DELAY_MS = issueDelayMs.toString(); }

// Never die silently: formal.err was empty on 2026-12-19, so log fatal
// errors with a stack before exiting.
process.on('uncaughtException', (e) => { console.error('FATAL uncaughtException', e && e.stack || e); process.exit(1); });
process.on('unhandledRejection', (e) => { console.error('FATAL unhandledRejection', e && e.stack || e); process.exit(1); });

// Load config
const config = loadConfig();

// Create logger
const logger = createLogger(config.runDir);

try {
  // Run the crew
  const result = await runCrew({ config, logger });
  
  // Run omega narration unless SKIP_OMEGA is set
  let narration = "";
  if (!process.env.SKIP_OMEGA) {
    narration = await omegaNarration({ config, logger });
  }
  
  // Append narration to morning report if non-empty
  if (narration && !process.env.SKIP_OMEGA) {
    // In a real implementation, we would append to the report file here
    logger.log("cli.narration-appended", { hasNarration: !!narration });
  }
  
  // Print summary JSON
  console.log(JSON.stringify({
    ...result,
    narration: narration || null
  }, null, 2));
  
  process.exit(0);
} catch (error) {
  console.error('FATAL', error && error.stack || error);
  process.exit(1);
}