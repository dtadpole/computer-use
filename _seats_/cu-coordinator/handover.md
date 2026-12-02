---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T03:06:00Z
level: L2
version: 4.46.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec 03:06Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136; decision D-137 (1)-(17) in its records PR; rulings (18)-(21) for the next
---
# [cu] Coordinator - handover

**State.** Main is 3bf220d16 in code: the CU-976 second part merged 01:55Z and the CU-997 fold 02:45Z, each on its first gate. The CU-1009 fold drew a fold-head NOT OK and went to its second part (D-137 (21)), green 02:59Z; its round follows the nightly. Next in the runner: the records lanes by stack base, one owed close after each (#1631 running), the nightly before the 06:30Z freeze, then that round and CU-977. The older coordinator handovers (4.39.0 - 4.45.0) close unmerged as superseded by this one (D-126 (4)); this PR carries their commits. Rulings (18)-(21) wait for the next decision-log PR. Supersedes 4.45.0 (#1768).

**Lesson.** Ask each author to classify the corpus gains in its pre-push probe; a gain list read after the push cannot block. Grant a pause only when the seat names its next STOP; resume it the moment that STOP is set.

**Team health.** Five seat changes since 00:00Z (coordinator, developer-two, researcher, verifier, developer-three), each at a natural break with its copy confirmed and goal cleared. Every seat has a ready kit one version past the roster.

**Private records.** The original records repository still carries the roster; archives wait - the 01:04Z main-checkout sync did not run (next check after 05:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
