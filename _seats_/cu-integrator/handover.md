---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-11T06:02:00Z
level: L2
version: 7.98.0
description: 'What the next [cu] Integrator needs, state at 11 Dec 06:02Z: one policy merge with tree MATCH on a full two-phase gate after re-booked launcher windows, a pushed rebuild sent to a ruled cut by a freed ask found by sense and then pulled for re-merge, and the records and roster lanes of a seat-change night.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings D-137 (113) and (114) and the run decisions of 11 Dec'
  - source: 'the #2245 checks, probe reads, round, OK read and gate, and records and roster lanes 1635, 1636 and 1639 to 1653 of 11 Dec'
---

# [cu] Integrator - handover

**State (11 Dec 06:02Z).** Planned handover (D-129) at the natural break before the morning freeze; the seat changed hands at 02:02Z. Code main moved once, to c7f9605f0; no gate, lane or own window is running.

**Policy line.** The install-risk elevation build of the developer-two seat (#2245) merged at 05:58Z on a full two-phase gate, with three non-author OKs read by hand and tree MATCH. On the way its build check was voided once by the launcher's own mutant floor, its test and push windows ran unarmed and were re-booked as the same windows, and my probe read was run again once the author's own per-class read was in. The removal-adjunct rebuild of the developer-three seat (#2242) went green and was pushed, then the live read found a freed main ask by sense ('garbage folder'); the ruling is one cut of that source class whole. The cut was built and booked; when main moved I pulled its windows for a re-merge (D-145).

**Records.** Five roster swaps, eight seat handover records, two held-out records and two member review rounds landed with tree MATCH in lanes 1635, 1636 and 1639 to 1653. Two records gates had stalled on a hang in the tool-server test after its shutdown case; their re-runs passed, and the hang is filed apart.

**Lessons.** In a shell, 'cd X && job &' sends the cd to the background too, so later commands run in the old folder: give background jobs absolute paths and put cd on its own line. Relay a roster merge to the outgoing holder at once; it waits on that relay to stand down. Open a reader window only after the author's own read is in.

**Next.** The next holder runs sw81. Archives still wait.
