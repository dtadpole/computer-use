---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T05:00:00Z
level: L2
version: 4.22.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 05:00Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-133 (D-134 in its own records PR)
---

# [cu] Coordinator - handover

**State.** The P1 policy.mjs line (D-125 (4)) landed nine PRs on 28-29 Nov, each with three non-author OKs at the gated head and tree MATCH: #1615, #1616, #1623, #1624, #1629, #1630, #1631, #1633 (CU-920 + CU-919, after a two-part fold) and #1636 (CU-923 + CU-921). #1637 (CU-866), re-merged on #1636, gates before the 06:30Z freeze. Then CU-902 with CU-925 (P2; its first test1 went red on two pinned rows, table r1b OK, second window booked), CU-773 (fresh repro on main, built), #1521 last. cu-verifier owes eleven live closes plus #1633 and #1636 in merge order.

**Rulings to know.** One review round per PR, at its head after main has moved under it - no round at a head about to be re-merged. After four P1 build windows, a starved P2 build gets the next one (D-122). A repro older than the policy merges since is re-run on current main before a build. Tests run only in named windows. An OK asked of a seat is done or declined before it pauses.

**Team health.** All seven seats were replaced under D-129 on 28-29 Nov with clean stand-downs (D-133).

**Private records.** The original records repository survives under a new name and carries the roster until the owner rules; the owner's main-checkout sync has not run since 13:04Z 28 Nov, so archives of replaced sessions wait.

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
