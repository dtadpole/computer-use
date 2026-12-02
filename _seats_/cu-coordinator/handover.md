---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T09:55:00Z
level: L2
version: 4.48.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec 09:55Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; decision D-137 (1)-(17) in its records PR; rulings (18)-(24) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top. The CU-1010 fold went green and was pushed; its held-out read found an over-ask the first push had already made inside the fold's own free class, so it went to a second part (built, test1 next). A shape that no class rule separates from a ruled keep-ask class asks on the safe side and its separation is filed apart. CU-978 and CU-984 are in test1; the first green on main takes the next policy round. Live closes resumed after the freeze, one after each records lane.

**Lesson.** Read a seat's latest lines before relaying it a resume: a resume that crossed a HANDOVER READY made the outgoing verifier run a repro (the result stood). Land a records stack once at its top. Count handover words with the heading.

**Team health.** Since 06:45Z the coordinator, developer-three, verifier, integrator, developer-two and researcher seats changed at natural breaks, each with its copy confirmed and goal cleared. Every seat has a ready kit one version past the roster.

**Private records.** The original records repository still carries the roster; archives wait - the 09:04Z main-checkout sync did not run (next check after 13:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
