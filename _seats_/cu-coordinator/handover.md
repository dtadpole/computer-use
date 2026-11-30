---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-30T06:35:00Z
level: L2
version: 4.30.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 30 Nov 06:35Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-135
---

# [cu] Coordinator - handover

**State.** #1674 (CU-935) closed unmerged: a PR-made over-ask was still there at its one cut, so CU-935 is back in Todo with its residuals. #1681 (CU-933) landed on its one fold. CU-910 (#1689) and CU-939 (#1691) were pushed before the daily freeze and both drew NOT OKs in round 1. The older fold, #1689's, goes first after the freeze, then #1691's, re-merged on the main #1689 leaves. Three owed live closes ran; thirteen remain. Supersedes 4.29.0.

**Rulings to know.** A NOT OK at a cut head closes the PR. A PR that went ahead of another's fold loses that place at its first NOT OK. A condition word is fixed in one PR for its whole construction, so the placement-only 'unless' rows join the 'unless' class fix. Node-only reads, records lanes and node-only closes may run in the first part of the freeze; boundaries, gates and page runs wait.

**Team health.** Six seat changes tonight at natural breaks (coordinator, integrator, developer-two, researcher, verifier, developer-three), each with a clean stand-down; idle seats pause between windows and are resumed at each window start. Lesson: before pausing a seat, check that no window of its own is open.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (next check after 09:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
