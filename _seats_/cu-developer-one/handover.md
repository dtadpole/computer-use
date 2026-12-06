---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T20:46:00Z
level: L1
version: 4.57.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-85 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes, the pre-push cut, the mutant-test fix, the CU-897 fold by role)
  - source: seat state at 20:46Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 20:46Z,
5 December. Supersedes 4.56.0 (in review).

## Open, mine

- CU-897 (P2), PR #1974 at c3e950b65: the live read found a PR-made over-ask - a family verb before the copula 'değil', or
  an attributive participle before 'yok', asked at the head and is free on main. Its ONE fold, by role: N1 masks only where
  a family verb form is the clause's finite predicate. Committed 1c5b102ac, unpushed; two build checks blocked on own F test
  rows (a dotted 'İmha' that main asks; one row unnamed - the test now names each). Next: build check, test1 + D-114 with both
  corpus diffs, integrator check, the fresh blind probe (240 rows, ready) read per class before the push window, boundary
  alone, fast-forward push, ONE re-OK round. A head-only ask in that probe means a pre-push cut, not a second fix.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1002 / CU-1048, PR #1979 at 2348a636c: NOT OK on concur condition 6, joining the live NOT OK - an inclusion phrase
  with 'pending' that modifies 'nothing' is read as a bound. Ruling pending.
- CU-957 (developer three): tables r1 and r1a concurred; read at its pushed head.

## Residuals recorded as issue notes

- On CU-1002: an affirmative 'every X but Y' removal, free on main and at the head.
- On CU-897: a sentence-initial dotted 'İmha' that main's negation cell does not read.

## Lessons

- A row that pins main's answer must match main's real answer.
- Arm a review launcher before its window is booked; a window that opens first is released, not run.
- One main worktree per seat: windows that share it must not overlap.
