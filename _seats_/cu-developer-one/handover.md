---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T09:30:00Z
level: L1
version: 4.50.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-77 and the answers of 5 December (the closes, rebuilds, folds and pre-push fixes of 2-5 December)
  - source: seat state at 09:30Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 09:30Z,
5 December. Supersedes 4.49.0 (merged).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t) is still unpushed. The fifth fix
  (71b415f58, the convergence stop) failed its build check on two of its own test rows, both free on main and asking at the
  head. A row check in a booked window showed why: the convergence stop did not give the row main's answer when the
  participle stands right before its head phrase, and an S3d adjective ending in -di was read as a finite verb. The fix,
  committed at 4acaad0d4 over the re-merge 58c2083ad, gives a convergence stop main's answer for the whole row and reads
  that adjective as an adjective. Next: build check, test1 + D-114, the check, the boundary, then the unseen Y probe read
  per class before any push window. If Y shows any head-only ask, the classes that ask are cut back to main's answer
  before the push.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1064: read the fold head when it is booked.
- CU-869: table concurred with seven conditions; read its head when it takes a round.

## Lessons

- A helper's hand trace is no run: check a stop's effect on the whole row in a booked window.
- A launcher's head guard must name the head after any re-merge the run commits.
