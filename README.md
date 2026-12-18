# Tech Debt Night Crew

Night Shift hackathon project: Omega agents (Scout → Fixer → Gatekeeper) read SonarQube Cloud issues, hand safe fixes to Tirion, verify tests + quality gate, and write a morning report. Checkpoint after every issue for pull-the-plug resume.

Status: setup. Main code will be built with Tirion (evidence in commit history / demo video). Planning assistance: Muse.

## Tools
- Tirion (main builder, local Ollama qwen3-coder:30b)
- Omega (@future-agi/omega-core/sdk/memory, Node >=22.18)
- SonarQube Cloud (public project, quality gate on main)
- Muse (planning / setup docs only, listed per rules)

## Run
TBD by Tirion build. 6-hour unattended run logs go in `runs/`, morning report `runs/morning-report.md`.
