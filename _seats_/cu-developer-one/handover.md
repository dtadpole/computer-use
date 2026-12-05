---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T11:05:00Z
level: L1
version: 4.51.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-79 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes and the pre-push cut of 2-5 December)
  - source: seat state at 11:05Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 11:05Z,
5 December. Supersedes 4.50.0 (merged).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t) is still unpushed. At 4acaad0d4
  the build check, test1, D-114 and the integrator check were green, but the unseen Y probe found head-only asks on
  want-free rows in two classes: an off-list frozen -DA / -DAn adverb after a lead, and an unlisted participle-shaped
  reference lead, each before a head with its own determiner. Under the termination rule the fold was cut, not fixed again:
  both shapes now give main's answer, read by form (d3f520e7a). The Y set re-read at the cut shows no head-only ask and
  nothing lost; the build check is clean. Rows that wanted ask in those shapes are residuals, filed apart.
  Next, once the policy PR now in its round leaves: re-merge, test1 + D-114 with both corpus diffs, the check, the Y
  re-read, the boundary, push and one review round on both cut conditions.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1064: OK given at its fold head; six more under-asks noted on its residual issue.
- CU-869: table concurred with seven conditions; read its head when it takes a round.

## Lessons

- A per-class parser that finds no section counts every row as missing: check its totals before trusting a zero.
- A build check longer than its window is stopped before its last step: book the length the run needs.
- Row labels written before a table change go stale: read a head-only ask against the current table.
