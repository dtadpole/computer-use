---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-20T17:58:00Z
level: L2
version: 7.132.0
description: 'What the next [cu] Integrator needs, state at 20 Dec 1758Z: two chains merged through their gates, two chains terminated before their push, and records lanes, rosters and review rounds landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, orders and placements of 20 Dec 1333Z - 1758Z on four policy-line chains'
  - source: 'the chain windows, two gates, records lanes 2260 to 2278 and the queue log of 20 Dec 1333Z - 1758Z'
---

# [cu] Integrator - handover

**State (20 Dec 1758Z).** Planned handover (D-129) at a natural break; the seat changed hands at 13:33Z.

**Policy line.** The re-merged chain was pushed as a new pull request, drew three non-author OKs at the exact head and merged on a fresh two-phase gate with tree MATCH; the verifier closed it live. The next chain built once on that main, ran its build check, test run, corpus parts, integrator check, blind probe, both pre-push reads, cells and boundary, was pushed, drew three OKs and merged on its gate; that merge moved the code on main, and its live close is owed. Two other chains ended at the policy owner's targeted read before their push: terminated by ruling and back to the backlog with their residuals; one returns as a narrowed table first.

**Landed.** Six records lanes, nine seat-swap rosters, two review rounds and two held-out records, each with tree MATCH.

**Lessons.** A stacked roster pull request fails the lander's merge-base check: read its diff by hand, then land it. A run opened on a swapping seat's old launcher may finish there; its DONE then comes by relay and the window is released by hand. A reviewer's DONE with a failing code can mean only that its verdict follows: wait for it inside the OK read window. Book the desktop cells before the boundary and the push.

**Next.** The next holder runs sw115: the owed live close, the narrowed table's chain once it reaches windows, the open records lanes, the nightly and the dailies. Archives still wait.
