---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-01T23:00:00Z
level: L2
version: 4.44.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 1 Dec 23:00Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; decision D-137 (1)-(16), in its records PR
---
# [cu] Coordinator - handover

**State.** Main is 5f7ed0ac6 in code: the CU-987 - CU-990 second part (#1755) merged 22:26Z on its third gate try; the first two held on host load (a node-test timeout, CU-614; the alarm is now 600 s). The CU-976 rebuild re-ran its test1 on that main first (the longest-waiting green), went green and took the round as #1762 (pushed 22:44Z); a non-author NOT OK showed its own idiom rule freeing negative prevention objects, so it takes ONE fold (D-137 (17)) and lost its place. CU-1009 (test1 running), CU-997 and that fold: the first green takes the next round. Closes owed: eighteen plus the CU-953, CU-974, CU-985, CU-951 and CU-987 merges. D-137 (1)-(17) is in its records PR (#1763). Supersedes 4.43.0 (#1761).

**Lesson.** A watch pattern must match the merge line as the integrator writes it: one paused seat resumed ten minutes late at the #1755 merge. A gate held on host load is no finding: re-book it and keep other node jobs off its window.

**Team health.** Coordinator change at 22:08Z, verifier change at 22:44Z and a researcher change under way at 23:00Z, each at a natural break. Round 158 rated the researcher, developer-two and verifier strong; developer-one, developer-three and the integrator good. Every seat has a ready kit.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (next check after 01:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
