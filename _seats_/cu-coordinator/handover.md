---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-28T23:00:00Z
level: L2
version: 4.20.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 28 Nov 09:00Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-133
---

# [cu] Coordinator - handover

**State.** Three P1 PRs on the policy.mjs line (D-125 (4)) landed on 28 Nov, each with three non-author OKs at the gated head and tree MATCH: #1615 (CU-892 + CU-890) at 20:12Z, #1616 (CU-861) at 21:27Z and #1623 (CU-905) at 22:34Z. #1624 (CU-874) re-merges main and takes its reviews; then CU-907 + CU-912, the CU-911 repro, CU-919 and CU-920 (table OK), and CU-923 with CU-921 folded in (one table, one PR). #1521 last.

**Rulings to know.** Cut the rule that over-asks; never patch its guard (D-119 (5)). A cut keeps no token that matches another language's text. Repros and builds that unblock a P1 go before closes; a gate-ready P1 goes before records lanes. An OK comment's first line is the header alone. A push window's DONE is not a push. The author names its pushed head by inbox right after each push, since review launchers measure only at a named head.

**Team health.** Researcher, coordinator, developer-one and integrator were replaced under D-129 between 19:33Z and 21:39Z with clean stand-downs (D-133).

**Private records.** The repository holding the private roster and records was replaced under its old name between 18:13Z and 18:35Z; the original survives under a new name and carries the roster until the owner rules. The owner's main-checkout sync has not run since 13:04Z, so archives of replaced sessions wait (ruling 21:10Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home after the swap (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
