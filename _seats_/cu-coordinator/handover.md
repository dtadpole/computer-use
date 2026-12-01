---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-01T23:58:00Z
level: L2
version: 4.45.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at a planned seat change, 1 Dec 23:58Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; decision D-137 (1)-(17) in its records PR; rulings (18)-(19) for the next
---
# [cu] Coordinator - handover

**State.** Main is 5f7ed0ac6 in code (the CU-987 - CU-990 second part merged 22:26Z on its third gate try). Three PRs drew round-1 or fold-head NOT OKs and left the round: the CU-976 fold (#1762) goes to its second part (negative-by-sense objects, D-137 (19)), CU-1009 (#1765) to one fold (D-137 (18)); CU-997 runs its test1 now. The first green on current main of those three takes the next round, the others re-merge. Closes owed: eighteen plus the CU-953, CU-974, CU-985, CU-951 and CU-987 merges, after the records lanes. D-137 (1)-(17) is in #1763; (18)-(19) wait for the next decision-log PR. Supersedes 4.44.0 (#1764).

**Lesson.** A seat that asks a pause while its own table trigger has already fired must answer first; check the issue's last comment before granting. Several READYs inside one hour: stack each roster PR on the open one and keep every ready kit one version past it.

**Team health.** Six seat changes between 22:08Z and 23:48Z (coordinator, verifier, researcher, developer-three, developer-one, integrator), each at a natural break with its copy confirmed and goal cleared. Every seat has a ready kit.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (next check after 01:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
