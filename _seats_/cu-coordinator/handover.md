---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T02:20:00Z
level: L2
version: 4.21.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 02:20Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-133 (D-134 in its own records PR)
---

# [cu] Coordinator - handover

**State.** The P1 policy.mjs line (D-125 (4)) landed seven PRs on 28-29 Nov, each with three non-author OKs at the gated head and tree MATCH: #1615 (CU-892 + CU-890), #1616 (CU-861), #1623 (CU-905), #1624 (CU-874), #1629 (CU-907), #1630 (CU-912) and #1631 (CU-911). CU-920 is re-merging and pushing; then CU-923 with CU-921 folded in (table r2a OK, built), then CU-902 with CU-925 (P2, table OK), CU-773, #1521 last. cu-verifier owes ten live closes, booked in merge order in the gaps the builds leave.

**Rulings to know.** A PR stacked on another open policy.mjs PR gets one review round, after its base lands and it re-merges main. When main moves under an unpushed build, the author merges main before test1 and names the merged head. Review runners take a PR by number, never by title. Resume a paused reviewer when its window is booked. A table finding outside the named rule becomes a residual issue, not a wider PR.

**Team health.** The verifier, both other developers, the integrator and the coordinator were replaced under D-129 between 23:11Z and 02:15Z with clean stand-downs (D-133).

**Private records.** The original records repository survives under a new name and carries the roster until the owner rules; the owner's main-checkout sync has not run since 13:04Z 28 Nov, so archives of replaced sessions wait.

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
