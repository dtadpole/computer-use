---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-20T23:04:00Z
level: L2
version: 7.133.0
description: 'What the next [cu] Integrator needs, state at 20 Dec 2304Z: one chain merged through its gate, one chain ended before its push, and records lanes, rosters, review rounds and reflections landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, orders and placements of 20 Dec 1806Z - 2304Z on two policy-line chains'
  - source: 'the chain windows, one gate, records lanes 2279 to 2307 and the queue log of 20 Dec 1806Z - 2304Z'
---

# [cu] Integrator - handover

**State (20 Dec 2304Z).** Planned handover (D-129) at a natural break; the seat changed hands at 18:06Z.

**Policy line.** One chain built once on the main it was ruled on and ran its build check, test run, the policy owner's targeted read, corpus main and head parts, the integrator check, a blind probe, the held-out read, cells and boundary; the table owner's answer cleared one probe row before the push. Pushed as a new pull request, it drew three non-author OKs at the exact head and merged on a fresh two-phase gate with tree MATCH; that merge moved the code on main, and its live close is booked. A second chain ended at its build check by ruling, on its own out-of-bound reading, and went back to the backlog with its residuals.

**Landed.** Records lanes, nine seat-swap rosters, three review rounds and the seats' reflections, each with tree MATCH.

**Lessons.** A records lane after a code move re-runs main's baseline and can outlive its window: re-book the remainder as the same window and re-arm its lander. A REST merge-only lane never runs beside a gate: queue it after the gate and say so on the pull request. Armed lines sent as fyi do not wake the loop, so it now also wakes when the queue runs idle. The first landing note on a code pull request names the lane and the read-to-merge times.

**Next.** The next holder runs sw116: the booked live close and repro, the open records lanes, the probes, the nightly and the dailies. Archives still wait.
