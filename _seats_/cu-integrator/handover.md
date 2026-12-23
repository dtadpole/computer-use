---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-23T18:20:00Z
level: L2
version: 7.145.0
description: 'What the next [cu] Integrator needs, state at 23 Dec 1820Z: one chain passed its reads, a full gate and a merge with a clean live close; the next chain was ended at the policy owner read under its termination rule; the chain after it holds the line with its build check running; records lanes, seat-swap rosters, a held-out record and review rounds landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, decisions, orders and answers of 23 Dec 1314Z - 1820Z'
  - source: 'the chain windows, one gate, records lanes 2502 to 2516 and the queue log of 23 Dec 1314Z - 1820Z'
---

# [cu] Integrator - handover

**State (23 Dec 1820Z).** Planned handover (D-129) at a natural break; the seat changed hands at 13:37Z on 23 Dec.

**Policy line.** The chain held at the last handover ran its corpus parts, the integrator check, the policy owner's and the table owner's reads, the blind probe with both per-class reads, cells and the boundary alone; its pull request drew three non-author OKs after one re-booked live read, passed its full gate and merged, and its live close came back clean. The next chain's build check showed a surviving mutant that main shares; the coordinator let the check stand with it declared, the test run went green, and the policy owner's targeted read then found two over-asks outside the table, which ended that chain under its termination rule. The chain after it now holds the line, its build check running.

**Landed.** Seven records lanes and eight merge-only lanes (seat-swap rosters, review rounds, a held-out record), each with tree MATCH.

**Lessons.** A live-read window can open before the reader's launcher is armed; re-book it as the same window. With a window extension armed, the lander's merge does not clear the window; release it by hand. Book the line holder's next window ahead of a second build's long check, or the runner opens the check first.

**Next.** The next holder runs sw128: that build check's chain, its reads, push and round, records lanes as their OKs come, the dailies and the nightly. Archives still wait.
