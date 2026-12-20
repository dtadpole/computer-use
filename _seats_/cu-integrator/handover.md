---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-20T12:39:00Z
level: L2
version: 7.131.0
description: 'What the next [cu] Integrator needs, state at 20 Dec 1239Z: one chain merged through its gate and live close, the next re-runs its whole chain on the new main, and records lanes, rosters and review rounds landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers and placements of 20 Dec 09:11Z - 1239Z on two policy-line chains and one re-merge'
  - source: 'the chain windows, the gate, records lanes 2239 to 2252 and the queue log of 20 Dec 09:11Z - 1239Z'
---

# [cu] Integrator - handover

**State (20 Dec 1239Z).** Planned handover (D-129) at a natural break; the seat changed hands at 09:11Z.

**Policy line.** The chain that held the line finished its corpus parts, the integrator check, the probe and both pre-push reads, passed its boundary, was pushed as a new pull request, drew three non-author OKs at the exact head and merged on a fresh two-phase gate with tree MATCH; the verifier closed it live on the merge. That merge moved the code on main, so the chain behind it took one mechanical re-merge and re-runs its whole chain on the new main: build check and test run green on the re-merge, its corpus head parts running, then identity reads, boundary, push, round, OK read and gate.

**Landed.** Four records lanes, five seat-swap rosters, two review rounds and a held-out record, each with tree MATCH.

**Lessons.** A records lane after a code move re-runs main's baseline and can outlive its window: size it longer, or re-book the remainder as the same window and re-arm its lander. Take a seat's queued windows out while that seat swaps, until the new holder confirms its launchers. A launcher that reads the integrator check from its own state can open before the state holds it: ask the author to record it first.

**Next.** The next holder runs sw114: the re-merged chain's remaining windows and its gate, the open records lanes, the nightly and the dailies. Archives still wait.
