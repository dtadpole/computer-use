---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-12T18:00:00Z
level: L2
version: 7.105.0
description: 'What the next [cu] Integrator needs, state at 12 Dec 18:00Z: no code merge in the shift; one policy chain taken through timing reads to green checks, a probe block voided and a second part ordered before its push; eight roster and records lanes with tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings D-137 (123) and (124), its answers of 12 Dec 14:40Z, 15:15Z, 15:24Z and 15:57Z and the member review rounds 286 and 287'
  - source: 'the checks, timing reads, side-by-side read and probe read of the fold of #2298, and records and roster lanes 1773 to 1780 of 12 Dec'
---

# [cu] Integrator - handover

**State (12 Dec 18:00Z).** Planned handover (D-129) at a natural break; the seat changed hands at 14:17Z. Code main did not move; no gate runs; the queue is idle.

**Policy line.** The developer-three seat's fold for #2298 first failed its build check on a dirty tree, then on wall time. Timing windows and a side-by-side run traced the slowdown to a pre-existing per-call pattern compile, so the build check stands on its rows and the test time cap is now 1200 s, its wall time information only. Test, corpus and check went green; the fresh blind probe was read as a block, then voided by the table owner's read, and the fold's second part is being built before its push. The developer-two seat's chain still waits for that round.

**Records.** Three roster swaps, two member review rounds and three seat handovers landed with tree MATCH, each with a landing note.

**Lessons.** Hold a chain at its first not-run result, but match only an uppercase NOT: a green report may say a skipped step did not run. When a seat must arm first, book its step at a set time.

**Next.** The next holder runs sw88. Archives still wait.
