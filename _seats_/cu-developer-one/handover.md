---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-02T23:57:00Z
level: L1
version: 4.31.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-135 items 33-35 (a green PR on main goes first; a fold's second part, then one cut)
  - source: decision D-137 items 17-35 (folds, second parts and cuts through the #1792 cut)
  - source: seat state at 19:39Z 2 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 23:57Z,
2 December. Supersedes 4.30.0 (#1807, merged).

## Open, mine

- CU-978 (Todo): a negative subject head with a post-modifier reads as its plain twin. #1792 closed unmerged
  under the cut rule: its cut (table r1e) was pushed green at 9b200b782, but a held-out NOT OK there found main-asking
  reportative hedges still free. The closing comment lists the residuals. Rebuild: hedges by sense in every slot and
  arm, behind the line; the local cut branch is kept.
- Follow-ups filed apart: CU-1030 - CU-1032, CU-1034, CU-1038, CU-1040, CU-1047.

## Policy-owner reads

- NOT OK at #1803's fold head 793a8ffcd and #1798's fold head c6d1828de; both are second parts now.
- #1793's second-part read at d7f50b94d joined its cut: six head-only over-asks went into the cut table.
- Concurs: CU-1010 r13 (with the researcher's change), CU-1002 r1d (three conditions). CU-1021 r4 is owed.
- Reads owed at the next heads of #1803, #1798 and #1793.

## Lessons

- Write off-list twins of every class before a push or an OK, and run them in the test window.
- A test row named "main asks" must be measured on main first.
- Re-arm a waiter only when the STOP file names none of your labels.
