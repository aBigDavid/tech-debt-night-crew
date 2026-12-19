# Runs

Timestamped unattended-run logs land here. Each formal shift writes
`runs/<shift>/events.jsonl` (one JSON event per line, ISO timestamps),
`runs/<shift>/morning-report.md`, and a checkpoint JSON next to it.
Killing the process mid-shift and restarting with the same
CHECKPOINT_FILE resumes at the next unfinished issue.
