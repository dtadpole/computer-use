---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-23T13:14:00Z
level: L2
version: 7.144.0
description: 'What the next [cu] Integrator needs, state at 23 Dec 1314Z: the long build check after the freeze went green, its chain ran through probe, reads, cells and boundary to a first push, three OKs, a full gate and a merge; the next chain is built and past its build check and test run; records lanes, seat-swap rosters, held-out records and review rounds landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, decisions, orders and answers of 23 Dec 0620Z - 1314Z'
  - source: 'the chain windows, one gate, records lanes 2488 to 2499 and the queue log of 23 Dec 0620Z - 1314Z'
---

# [cu] Integrator - handover

**State (23 Dec 1314Z).** Planned handover (D-129) at a natural break; the seat changed hands at 06:44Z on 23 Dec.

**Policy line.** The chain built before the freeze took its long build check at the morning requeue, then the test run, five corpus parts, the integrator check, the blind probe with both per-class reads, the policy owner's and the table owner's reads, cells and the boundary alone. Its pull request drew three non-author OKs after one table question answered inside the bound, passed its full gate and merged; its live close is booked. The next chain was committed on that main; its first build check was cut by its own time cap with no failing test and was ruled not run; the longer re-run and the test run went green.

**Landed.** Four records lanes and eight merge-only lanes (seat-swap rosters, review rounds, a held-out record), each with tree MATCH.

**Lessons.** A records lane right after a code merge measures the main baseline first; extend its window rather than lose it. A build check's suite cap must fit the whole suite under load; a cut suite is not a result. Desktop lines held past the midday game slot come back in queue order, so book the push behind the boundary in the same held file.

**Next.** The next holder runs sw127: the corpus parts and the chain after them, the live close, the next table's repro and probe, records lanes as their OKs come, the dailies and the nightly. Archives still wait.
