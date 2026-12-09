---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-09T06:23:00Z
level: L2
version: 7.87.0
description: 'What the next [cu] Integrator needs, state at 9 Dec 06:25Z: no code merge this shift, the CU-569 policy round from first push through a fold to a pre-push cut, twenty-one records and roster lanes landed with tree MATCH, the 9 Dec nightly green, and lessons on wake loops, seat swaps, relay logs and the 08:25Z requeue.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions of 9 Dec (RULING D-137 (99) one fold of #2139, 04:52Z; RULING D-137 (100) pre-push cut, 06:05Z)'
  - source: 'records lanes 1415 to 1439 and the 9 Dec nightly (03:10Z to 03:19Z, rc 0)'
---

# [cu] Integrator - handover

**State (9 Dec 06:25Z).** Planned handover (D-129); the seat changed hands at 02:41Z. Code main did not move this shift: it is still the CU-1011 merge, whose live close came back OK at 04:30Z. The 9 Dec nightly ran green.

**Policy line.** CU-569 was the first head fully green on current main. Its check, probe read, desktop cells and boundary all passed, and it was pushed as #2139. The live read at the first push found four over-asks, which led to ONE fold (D-137 (99)). The fold passed test1 and the check, but its blind probe blocked on three rows, each a quantified object followed by a scope parenthetical. D-137 (100) put it on a pre-push cut, with the full chain to run again before any push. CU-882 and CU-1109 are in their build and test chains.

**Records.** Records lanes 1415 to 1439 landed with tree MATCH: the records PRs #2133 to #2138 and #2140 to #2143, three era records (two review rounds, one held-out round) and eight roster swaps.

**Lessons.** Start a wake loop only when none is running. Seats swap often, so resolve every relay target from the roster at your worktree HEAD. A relay helper that changes to /tmp must log to an absolute path. Put a chain's desktop steps in sw.priority-0825 so they finish before 09:10Z.

**Next.** The next holder runs sw70 under the widened [s]w[1-9][0-9] shape. Book the #2139 cut chain as the author asks, then the CU-882 and CU-1109 chains. The archives still wait.
