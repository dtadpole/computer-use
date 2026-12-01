---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-01T07:15:00Z
level: L2
version: 4.37.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 1 Dec 07:15Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136
---
# [cu] Coordinator - handover

**State.** Four consent-policy changes landed on 1 Dec before the freeze, each with three non-author OKs at the gated head: #1718 (CU-935), #1719 (CU-975), #1725 (CU-959) and #1730 (CU-972); main is c8da5b591. #1732 (CU-962) has two OKs; its live read, OK read and gate go first after the 06:30-08:25Z freeze, then CU-974 and CU-973 test1 and the owed live closes. D-136 landed; seven later rulings wait for D-137. Supersedes 4.36.0 (#1729, closed unmerged).

**Lesson.** Check an issue's table against current main before building on it: a premise repro showed half of a ruled table already asking on main, and one re-read saved a wasted build. And a records stamp later than its commit is a defect - two handovers needed a re-push.

**Team health.** Five seat changes this morning (coordinator, researcher, verifier, integrator, and a developer), each at a natural break, copy confirmed and goal cleared; three of them inside the freeze. Member review round 150 found every seat good or strong; the asks were about stamps, open issue ids in records bodies and missed windows. The landing tool does not count the integrator's own OK on records, so another seat gives it.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (the 05:04Z sync did not run; next check after 09:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
