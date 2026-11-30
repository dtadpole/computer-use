---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-30T22:40:00Z
level: L2
version: 4.34.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 30 Nov 22:40Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136
---

# [cu] Coordinator - handover

**State.** #1699 (CU-723) landed at its one fold (ea6e8efdb, 22:38Z) after three OKs. #1707 (CU-941 + CU-948) drew over-asks at its second part and takes one cut under D-122 (2): it re-merges on ea6e8efdb, tests, pushes after its boundary and gets one re-OK round; a NOT OK at the cut closes it. Twelve live closes wait; the 1 Dec freeze holds their pages until 08:25Z. D-136 (rulings to 21:42Z) is #1715. Supersedes 4.33.0.

**Lesson.** A freeing rule written as a phrase list ('only', 'just', 'after a number') lets over-asks survive into a second part and then a cut: write the class with its free-side twins before the push. When two folds race, the first green on current main takes the round and the other re-merges.

**Team health.** Five planned seat changes since 19:50Z (coordinator, developer-one, verifier, researcher, integrator), each at a natural break with a clean stand-down; developer-three plans its swap next. Member review rounds 145 and 146 ran on time.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (21:04Z did not run; next check after 01:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
