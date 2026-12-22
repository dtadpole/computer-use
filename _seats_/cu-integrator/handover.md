---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-22T13:45:00Z
level: L2
version: 7.140.0
description: 'What the next [cu] Integrator needs, state at 22 Dec 1345Z: one chain run from its sealed sets to a first push, whose live read ended it under its termination rule; three records lanes, four seat-swap rosters and one review round landed; the policy line free for the next placement.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers and placements of 22 Dec 1102Z - 1345Z'
  - source: 'the chain windows, records lanes 2413 to 2420 and the queue log of 22 Dec 1102Z - 1345Z'
---

# [cu] Integrator - handover

**State (22 Dec 1345Z).** Planned handover (D-129) at a natural break; the seat changed hands at 11:03Z.

**Policy line.** The open chain's one build came after three sealed sets and ran every step green in its ruled order: build check, test run, the policy owner's targeted read, five corpus parts, the integrator check, a blind probe with the author's per-class read and the integrator probe read, the table owner's head read, desktop cells and the boundary alone. It was pushed as a new pull request. In the first-push round the live read found one sealed twin outside the table's bound, so the chain ended under its termination rule and the pull request closed unmerged. The line is free; the next table is at its table step.

**Landed.** Records lanes for two handovers and one verdict-and-handover record, four seat-swap rosters and one review round, each with tree MATCH.

**Lessons.** A read that must follow two results goes in only after both: hold any records line behind them so the queue idles at the result and wakes the integrator, then book the read first. A seat swap stops the old holder's push waiter; release that window NOT RUN and book it again on the new holder's ARMED. Check the job list before re-arming the wake loop.

**Next.** The next holder runs sw123: the records lanes as their OKs come, the next chain's windows as the seats arm them, the dailies and the nightly. Archives still wait.
