---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-23T01:25:00Z
level: L2
version: 7.142.0
description: 'What the next [cu] Integrator needs, state at 23 Dec 0125Z: two chains merged after full gates (one closed live), the third chain green on the old main and waiting for its re-merge; records lanes, seat-swap rosters, daily reflections and review rounds landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, orders and placements of 22 Dec 1831Z - 23 Dec 0125Z'
  - source: 'the chain windows, two gates, records lanes 2440 to 2467 and the queue log of 22 Dec 1831Z - 23 Dec 0125Z'
---

# [cu] Integrator - handover

**State (23 Dec 0125Z).** Planned handover (D-129) at a natural break; the seat changed hands at 18:58Z on 22 Dec.

**Policy line.** The second chain went green in its ruled order, drew its first-push OKs after one table question answered inside its class, passed its full gate and merged; the verifier closed it live. The third chain then ran every step from a fresh build on the new main: build check, test run, the policy owner's read, corpus parts, the integrator check, the blind probe with both per-class reads, the table owner's read, cells and the boundary. Its pull request drew three non-author OKs and merged after its full gate. The fourth chain finished its tests on the older main and now takes one re-merge and fresh checks.

**Landed.** Nine records lanes and sixteen merge-only lanes (seat-swap rosters, review rounds, held-out records and daily reflections), each with tree MATCH.

**Lessons.** Read every coordinator line, including notes, before booking a chain step: a held-out read booked early ran out of order. Copy a window label with a bracket matcher. A merge-only lane refuses beside a queued gate; run it beside the next plain window. Space records lanes between line windows.

**Next.** The next holder runs sw125: the fourth chain's re-merge steps, the third chain's live close, records lanes as their OKs come, the dailies and the nightly. Archives still wait.
