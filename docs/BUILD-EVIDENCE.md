# Build evidence (Tirion-built)

Subject code in src/, sample-app/, test/ was written by Tirion
0.5.0.983 headless (`tirion --mode build --prompt @chunk.md`) running
local Ollama qwen3-coder:30b ($0) on the author's PC, 2026-12-19.
LU (Muse) wrote the chunk prompts, ran verification, and fed exact
failure messages back to Tirion for fixes; LU did not hand-write
subject code. Tirion session ids (from its logs): chunk1
sess_b3153f4fbd897622, fixes sess_ba5647f1c963c2f7 /
sess_1e3eac5895780cc7 (smoke), chunk2 sess_d27e5a414f64264d,
sess_bb539bb931f0f204, sess_6939c9534ef181fb, sess_ad81cdc5bc971a61,
sess_ea02c80634d6df76, sess_6d89b57a7e4789f8, sess_f0949bf8fb75bc94,
sess_5849006c07138715, sess_d3acd97558c8014c, sess_49d65edad67daa25.
Omega CLI 1.5.0 verified: `omega agents run --model
ollama:qwen3-coder:30b --ephemeral` returned OMEGA_OK.
Tests at push time: crew 8/8, sample-app 6/6, dry-run smoke +
checkpoint resume (second run all already-done) verified.
