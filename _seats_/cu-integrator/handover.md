---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-23T06:15:00Z
level: L2
version: 7.143.0
description: 'What the next [cu] Integrator needs, state at 23 Dec 0615Z: the third chain re-merged, checked, gated, merged and closed live; the next chain built and waiting for its long build check after the morning freeze; records lanes, seat-swap rosters, held-out records and review rounds landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, orders and placements of 23 Dec 0145Z - 0615Z'
  - source: 'the chain windows, one gate, records lanes 2467 to 2484 and the queue log of 23 Dec 0145Z - 0615Z'
---

# [cu] Integrator - handover

**State (23 Dec 0615Z).** Planned handover (D-129) at a natural break in the morning freeze; the seat changed hands at 02:01Z on 23 Dec.

**Policy line.** The third chain took its one re-merge on the new main and ran every step again in order: build check, test run, corpus parts, the integrator check, the blind probe with both per-class reads, the policy owner's and the table owner's reads, cells and the boundary alone. Its pull request drew three non-author OKs after one table question answered inside its letter, passed its full gate and merged; the verifier closed it live. The next chain is built on that main; its build check is long and starts after the freeze.

**Landed.** Six records lanes and ten merge-only lanes (seat-swap rosters, review rounds and held-out records), each with tree MATCH.

**Lessons.** A records lane on a main moved by code runs the main baseline first; size it, or it stops at its window end and is re-booked whole. A window that cannot end before the freeze is deferred and returns at the morning requeue. A stacked roster lands after its base with the stacked lander.

**Next.** The next holder runs sw126: the long build check and the chain after it, the next table's probe, two booked records lanes and more as their OKs come, the dailies and the nightly. Archives still wait.
