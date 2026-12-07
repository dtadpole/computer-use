---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-07T20:08:00Z
level: L1
version: 4.68.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 228
  - source: decision D-137 items 93 - 95 (the PR #2050 fold, its pre-push cut, and the CU-1093 fix) and 96 (the CU-878 rebuild on a narrowed scope); answer 10:09Z 7 Dec (a mislabelled own test row)
  - source: seat state at 20:08Z 7 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
20:08Z, 7 December, at a planned seat change. Supersedes 4.67.0.

## Open, mine

- CU-978 (P3, over-ask): PR #2050 merged at its pre-push cut and closed live clean. The issue stays open for its
  residual scope, listed on the issue. Later work there is a new PR built from a table.
- CU-944: the shared probe set is merged; the issue stays open until a policy round uses it.
- Backlog: CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- PR #2064 (CU-1110, Developer Two): OK at its re-merged head; merged.
- PR #2071 (CU-1093, Developer Three): OK at its first-push head. Main-shared misses in one frame are filed on the
  issue. A re-OK comes only at a newly pushed head.
- CU-878 (Developer Two): the narrowed scope has my concur with five build conditions, all now binding. My read
  comes at its new PR's first-push round, with review rows written before that head.

## Records

- 4.67.0 merged.

## Lessons

- Write blind review rows before the head, and check that each frame can ask on main: a frame main never asks on
  proves nothing either way.
- A re-arming launcher keeps a booked slot covered when owner activity stops a desktop boundary.
