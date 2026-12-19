# Tech Debt Night Crew

A night shift automation tool that identifies and fixes technical debt using AI agents.

## What It Does

The Tech Debt Night Crew automates the process of identifying and fixing technical debt in codebases. It works through three main AI agents:

1. **Scout** - Identifies issues from SonarQube
2. **Fixer** - Uses Tirion AI to fix each issue
3. **Gatekeeper** - Checks quality gate and generates a morning report
4. **Omega** - Provides narrative summary of the night shift

## Architecture

```
Scout → Fixer (Tirion) → Gatekeeper + Omega Narration
```

## Setup

### Prerequisites
- Node.js >= 22.18
- npm installed
- Tirion AI agent installed and configured
- Ollama with qwen3-coder:30b model
- Omega CLI installed

### Installation
```bash
npm install
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| SONAR_TOKEN | SonarQube API token | "" |
| SONAR_PROJECT_KEY | Project key in SonarQube | aBigDavid_tech-debt-night-crew |
| SONAR_BASE_URL | SonarQube base URL | https://sonarcloud.io |
| OLLAMA_MODEL | Ollama model to use | qwen3-coder:30b |
| OMEGA_CMD | Omega CLI command | omega |
| TIRION_CMD | Tirion command | tirion |
| TARGET_DIR | Directory to fix issues in | sample-app |
| RUN_DIR | Directory for run outputs | runs/current |
| CHECKPOINT_FILE | Checkpoint file path | runs/checkpoint.json |
| MAX_ISSUES | Maximum number of issues to process | 12 |
| ISSUE_DELAY_MS | Delay between issues (ms) | 0 |
| DRY_RUN | Enable dry-run mode | 0 |

## How to Run

### Dry Run
```bash
DRY_RUN=1 SKIP_OMEGA=1 MAX_ISSUES=3 node src/cli.js run --dry-run
```

### Real Run (6-hour shift)
```bash
node src/cli.js run
```

### Resume After Pulling the Plug
The tool automatically saves checkpoints, so you can resume interrupted runs.

## SonarQube Cloud Project

[View project on SonarCloud](https://sonarcloud.io/dashboard?id=aBigDavid_tech-debt-night-crew)

## Built With

- **Tirion** - Local Ollama model for code fixes
- **Omega CLI** (@future-agi/omega-core/sdk/memory) - For narrative generation
- **AI Tools** - Muse (planning/orchestration by LU) - Disclosed

## Honest Limitations

- Requires SonarQube token for real execution
- May not fix all issues perfectly due to AI limitations
- Performance depends on Ollama and Tirion configuration