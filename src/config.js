export function loadConfig(env = process.env) {
  return {
    sonarBaseUrl: env.SONAR_BASE_URL || "https://sonarcloud.io",
    sonarToken: env.SONAR_TOKEN || "",
    projectKey: env.SONAR_PROJECT_KEY || "aBigDavid_tech-debt-night-crew",
    ollamaModel: env.OLLAMA_MODEL || "qwen3-coder:30b",
    omegaCmd: env.OMEGA_CMD || "omega",
    tirionCmd: env.TIRION_CMD || "tirion",
    targetDir: env.TARGET_DIR || "sample-app",
    runDir: env.RUN_DIR || "runs/current",
    checkpointFile: env.CHECKPOINT_FILE || "runs/checkpoint.json",
    maxIssues: Number(env.MAX_ISSUES || 12),
    issueDelayMs: Number(env.ISSUE_DELAY_MS || 0),
    dryRun: env.DRY_RUN === "1"
  };
}