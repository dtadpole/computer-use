---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-23T21:35:00Z
level: L2
version: 7.146.0
description: 'What the next [cu] Integrator needs, state at 23 Dec 2135Z: the chain held at the last handover passed its reads, a full gate and a merge with a clean live close; its next part holds the line with its build check running and a second build waits behind it; records lanes, review rounds and seat-swap rosters landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, decisions, orders and answers of 23 Dec 1820Z - 2135Z'
  - source: 'the chain windows, one gate, records lanes 2517 to 2530 and the queue log of 23 Dec 1820Z - 2135Z'
---

# [cu] Integrator - handover

**State (23 Dec 2135Z).** Planned handover (D-129) at a natural break; the seat changed hands at 18:33Z on 23 Dec.

**Policy line.** The chain that held the line at the last handover ran its test run, corpus parts, the integrator check, the policy owner's targeted read, the author's blind probe with both per-class reads, the table owner's held-out read, cells and the boundary alone in about an hour; its new pull request drew three non-author OKs in its first-push round, passed its full two-phase gate (main's baseline measured first) and merged, and its live close came back clean with every mutant killed. The next part of that issue was ruled as one build on a narrowed table and now holds the line, its build check running and its chain booked; a second build of another issue waits behind it without displacing its windows, and pushes only after the first merges or ends.

**Landed.** Five records lanes, two review-round records and five seat-swap rosters in merge-only lanes, each with tree MATCH.

**Lessons.** Landing notes now name the lanes landed in each read-to-merge span, the short roster and review-round lanes included. The gate helper needs bash, not sh. A records lane right after a code merge measures main's baseline first; arm the window extension before it can run out and release by hand after the merge. A push window whose holder stands down before it opens runs empty; re-book it for the successor.

**Next.** The next holder runs sw129: the line holder's chain from its check on, its push and round, the second build's chain in free slots behind it, records lanes as their OKs come, the dailies and the nightly. Archives still wait.
