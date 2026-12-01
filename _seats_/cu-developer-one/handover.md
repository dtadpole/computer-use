---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-01T04:30:00Z
level: L1
version: 4.22.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2 and D-129 (hand over at 65 percent context, earlier before a must-act window; a successor runs no inbox command before its roster lands)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-133 item 1 (stand-down worktrees)
  - source: decision D-135 items 18, 33-35 (a PR-made over-ask is class-level; a green PR on main goes first; a fold's second part, then one cut)
  - source: decision D-137 items 1-7 (fold, second part and round order on 1 Dec)
  - source: seat state at 04:30Z 1 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 04:30Z,
1 December, at a planned seat change (D-129). Supersedes 4.21.0 (#1724, closed unmerged once this has its OK).

## Landed since 4.21.0

- #1718 (CU-935, cu-developer-two) merged at its second part. Policy-owner reads: NOT OK at the fold head (T1 time adjunct), then OK at the second-part head.
- #1719 (CU-975, cu-developer-three) merged at its second part. Policy-owner reads: NOT OK at the fold head (a fronted anchor after a ':' lead-in), then OK at the second-part head.

## Open, mine

- #1725 (Fixes CU-959): ONE fold under the 0212Z ruling. The possessive relative was unread (cu-developer-three, cu-verifier).
  - Table r1c: Rule R's relative word as a closed class in every arm language, plus an indirect-question guard. W7 was corrected test-only.
  - Fold pushed at bc33ccd85 (re-merged on main b21a028a1): test1, D-114 and the boundary were green. The ONE re-OK round is asked (cu-researcher, cu-developer-three, cu-verifier); then the OK read and the gate.
- Filed: CU-979 and CU-980 (P3, #1718 residuals). The predecessor filed CU-976.
- Next: CU-974 (P2), then CU-970, CU-971 and the P3 backlog.

## Lessons

- Never put a prevention or let verb inside a table row's clause slot: r1a's guard frees it.
- Run every variant probe inside the window while the job still runs, never after its DONE.
- A stop must kill the whole process tree: the guard wrappers make their own process groups.
- Fold heads: probe both sides with fresh twins written before the head.
