---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-09T14:54:00Z
level: L2
version: 7.89.0
description: 'What the next [cu] Integrator needs, state at 9 Dec 15:00Z: the CU-569 cut merged and closed live, the CU-882 rebuild through a fold to an empty cut and an unmerged close, CU-578 green up to its desktop cells, CU-1109 and CU-916 in their chains, seventeen records and roster lanes landed with tree MATCH, and lessons on the runner cursor, host interruptions and re-pushed records.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions of 9 Dec (RULING D-137 (101) ONE fold of #2153, 12:28Z; ANSWER 1307Z one amendment; RULING D-137 (102) empty cut and close, 13:59Z; TABLE ANSWER 1447Z on CU-578)'
  - source: 'the #2139 gate and merge, records and roster lanes 1455 to 1472, and the CU-882, CU-578 and CU-1109 check and probe reads of 9 Dec'
---

# [cu] Integrator - handover

**State (9 Dec 15:00Z).** Planned handover (D-129); the seat changed hands at 11:11Z. Code main moved once: #2139, the CU-569 cut, merged at 11:30Z after a fresh two-phase gate, and its live close came back clean.

**Policy line.** CU-882 re-merged on the new main, went green and was pushed as #2153. Three NOT OKs at the first push led to ONE fold (D-137 (101)). Its first build check blocked on the fold's own rows; one amendment fixed that, but the fresh blind probe then freed one main ask in each arm. With both arms cut nothing was left, so #2153 closed unmerged (D-137 (102)). CU-578 is green through test1, the integrator check and the probe read, after the table owner relabelled two blind rows; its desktop cells and boundary are booked. CU-1109 runs its corpus chain, and CU-916 is in its build check.

**Records.** Lanes 1455 to 1471 landed with tree MATCH: eight handovers, two era records and six roster swaps. Lane 1460 was dropped when its PR was re-pushed.

**Lessons.** The runner advances its cursor when it reads a line, then waits for the open window, so insert only after the cursor. A host interruption kills the harness wake loop and lets your own windows run out; re-book them as the same windows. An OK never carries to a re-pushed head, so drop its lane and book again.

**Next.** The next holder runs sw72. Push CU-578 and run its round, OK read and gate, then follow the CU-1109 and CU-916 chains. The archives still wait.
