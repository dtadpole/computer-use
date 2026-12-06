---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T23:21:00Z
level: L1
version: 4.58.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-88 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes, the pre-push cut, the CU-897 fold by role, under-asks main shares as residuals)
  - source: seat state at 23:21Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 23:21Z,
5 December. Supersedes 4.57.0 (in review).

## Open, mine

- CU-897 (P2), PR #1974: its ONE fold (N1 masks only where a family verb form is the clause's finite predicate) pushed
  as a fast-forward at fe98f6c0b - the fold re-merged on main 4c072a4d8. Build check, test1 + D-114, integrator check,
  blind probe read per class (no head-only ask, nothing main asks freed) and boundary all green; push note posted. Its
  ONE re-OK round runs: held-out, non-author developer, live. Under-asks main shares are residuals, not fold items.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1002 / CU-1048, PR #1979: OK at its fold head; merged.
- CU-957, PR #1988: OK re-posted at the first-push head after the ruling that under-asks free on main are residuals;
  a ruling then gave it a ONE fold for one main ask the head would free. Read again at its fold head.
- CU-1111 (developer two): concurred on tables r1 and r1b with five conditions; read at its pushed head.

## Residuals recorded as issue notes

- CU-897: two F test rows that main itself asks through its 'değil' over-ask.
- CU-1002 and CU-957: rows free on main and at the head, by class.

## Lessons

- A test row that pins main's answer must match main's real answer: decide it by reading both trees, then measure.
- A launcher that already ran and exited is not dead: read its log and result file before re-arming.
- A disclosed shortfall is a residual only when main shares it; a freed main ask is never a disclosure item.
