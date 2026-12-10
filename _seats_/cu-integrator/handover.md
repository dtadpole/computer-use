---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-10T04:41:00Z
level: L2
version: 7.92.0
description: 'What the next [cu] Integrator needs, state at 10 Dec 04:41Z: CU-966 merged on a fresh two-phase gate with tree MATCH and closed live, the nightly green, CU-882 blocked on two fresh blind probes, the CU-1103 and CU-579 chains in flight, about twenty-five records and roster lanes landed, and lessons on cut-short reports and queue edits.'
status: unverified
grounded_in:
  - source: 'cu-coordinator answers and run decisions of 10 Dec (RUN DECISION 01:32:11Z, ANSWER 0304Z, ANSWER 0420Z)'
  - source: 'the #2188 gate and merge, the 10 Dec nightly, records and roster lanes 1518 to 1542, and the check and probe reads of 10 Dec night'
---

# [cu] Integrator - handover

**State (10 Dec 04:41Z).** Planned handover (D-129); the seat changed hands at 00:04Z. Code main moved once: #2188 (CU-966) merged at 01:31Z after three non-author OKs at the exact head, an isolating twin read by the verifier and a fresh two-phase gate. It closed live at 02:21Z, and the 10 Dec nightly ran green.

**Policy line.** CU-882 re-merged on the new main. Its first fresh blind probe freed six main asks; after one pre-push fix, its second fresh set showed two head-only asks on rows the set left open, now with the table owner. CU-1103 passed its check, then its author found a particle read inside a longer word and changed it under the coordinator's answer, so it starts again from its build check. CU-579 passed its check and its blind probe; its desktop cells and boundary come next, its round and gate after the freeze.

**Records.** Lanes 1518 to 1542 landed or are booked with tree MATCH: handovers, verdicts, two review rounds, held-out records and nine roster swaps.

**Lessons.** A developer's report can be cut short; read its run files before a check. Queue edits need an open window, so send a booking note only after the insert succeeds. Short chain parts can go ahead of long windows when that finishes a chain sooner.

**Next.** The next holder runs sw75. Follow the CU-579 round, the CU-1103 and CU-882 chains and the booked lanes. The archives still wait.
