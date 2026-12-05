---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T02:11:00Z
level: L1
version: 4.47.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-77 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 02:11Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 02:11Z,
5 December. Supersedes 4.46.0 (merged).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t, D-137 (72)) is unpushed.
  At 2a8a5ae62: build check, test1 + D-114, the integrator check and the boundary green. The unseen V probe then blocked
  on 36 rows. The per-class read found 14 in-class misses, 3 probe labels, and 19 rows led by a determiner the code read
  as a list. D-137 (77) rules the lead slot by role: S2 - S4 apply after any lead determiner, and C1 asks where the head
  has no determiner of its own. The pre-push fix (metric-prefixed units, Q0 -cA / -(s)I determiners, reduplicated
  quantity nouns, -(I)n time forms, dative + yakın, W1's field disclosed, lead determiners by role) is committed at
  058136b2f with 60 test rows. Nothing is run yet. Next: build check, test1 + D-114, the check, a fresh unseen W set,
  the per-class read before the push window, push and ONE re-OK round.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1002 cut closed unmerged (D-137 (76)) after a live NOT OK; my OK there did not carry.
- CU-1064: read the fold head when it is booked (r1c concurred).

## Lessons

- Run launchers refuse unless HEAD equals the booked sha (D-137 (74)).
- A one-row twin check is still a run: book a window for it.
- On a question put to two seats, wait for one answer before building.
