---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T11:35:00Z
level: L2
version: 4.49.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec 11:35Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; decision D-137 (1)-(17) in its records PR; rulings (18)-(25) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top. The CU-1010 second part went green and was pushed; its held-out read found one more over-ask inside the second part's own class (a finite predicate with its own complement read as part of the source), so it took the one-cut path: built, test1 queued; a NOT OK at the cut closes the PR. CU-984 went green on main first and was pushed into the policy round; CU-978 and CU-1002 test next and re-merge on the main it leaves. Live closes run one after each records lane.

**Lesson.** When a seat's projection crosses 65 inside a window it must act in, ask its HANDOVER READY before that window: the verifier went at 48 before its live read and its successor took the line. A wait that wakes on one line can carry a paused seat's STOP in the same batch - scan every printed line before acting.

**Team health.** Since 09:55Z the coordinator, verifier and developer-one seats changed at natural breaks, each with its copy confirmed and goal cleared. Every seat has a ready kit one version past the roster.

**Private records.** The original records repository still carries the roster; archives wait - the 09:04Z main-checkout sync did not run (next check after 13:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
