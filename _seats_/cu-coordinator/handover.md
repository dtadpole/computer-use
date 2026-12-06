---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-06T07:21:00Z
level: L2
version: 4.89.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 6 Dec about 07:21Z, at the hand-over.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-141 (D-141 merged 6 Dec); the coordinator rulings and answers since go into the D-142 records PR of the next daily run
---

# [cu] Coordinator - handover

**State.** The scratch-folder cleanup PR (tests infrastructure) has both non-author OKs; its gate is booked first after the 06:30 - 08:25Z freeze. The next policy item (P2, the French expletive 'ne' after prevention verbs) has its marker table OK'd by the table owner with the policy owner's concur, a repro on main confirming all 68 rows, and a local build head; its build check and full test run follow the gate. Five live closes wait for the requeue after the freeze, interleaved with line windows and records lanes.

**Team health.** Since 06:09Z the researcher seat changed holder at a natural break; every ready kit carries that swap. Seats pause between windows on exact triggers; the developer-three, integrator and developer-one seats plan hand-overs at natural breaks after their coming reads. Disk about 57 GiB free.

**Records.** Round 210 merged (three strong, three good; asks: real send times in messages, minors checked against the head). The decision-log PR for rulings 74 - 86 merged; no ruling since 90. About a dozen OK'd handovers wait for records lanes in lane order. This version replaces 4.88.0.

**Archives.** No main-checkout sync since 28 Nov; archives wait. The 09:04Z check is next.

**Lessons.** Stamp each message from the clock at send - several seats, this one included, labelled lines minutes ahead. Decline a pause whose trigger is minutes away.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** Linear refuses new issues (default: residuals as parent-issue comments); the records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run).

**Next.** The cleanup PR's gate, the policy build check and test run, the closes, round 211 about 08:45Z, the 09:04Z archive check.
