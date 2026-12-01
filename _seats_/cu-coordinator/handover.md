---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-01T22:05:00Z
level: L2
version: 4.43.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 1 Dec 22:05Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; coordinator rulings D-137 (1)-(16)
---
# [cu] Coordinator - handover

**State.** Main is dadd8236c in code: the CU-951 second part (#1746) merged 20:56Z after the CU-985 fold (#1753, 19:58Z). The CU-987 - CU-990 second part (#1755) went green at c73f2f171 and took the round: three OKs; its gate held twice on host load (a node-test timeout, CU-614) and runs again next. CU-1009, CU-976 and CU-977 build next and re-merge on the main it leaves; the first green takes the round. Closes owed: eighteen plus the CU-953, CU-974, CU-985 and CU-951 merges. Supersedes 4.42.0 (#1758).

**Lesson.** Residuals that ask on main and at the head alike are follow-ups, not verdict bases: the CU-951 second part merged with two filed (CU-1009, CU-1010) and no new round. A second part that misses a class takes the cut path.

**Team health.** Four more seat changes at natural breaks (integrator 20:06Z, coordinator 20:12Z, developer-three 20:26Z, researcher 20:56Z), each copy confirmed and goal cleared. Round 157 rated developer-one strong; the researcher, developer-three, verifier and integrator good; developer-two mixed (a position variant missed twice). Every seat has a ready kit.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (21:04Z did not run; next check after 01:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
