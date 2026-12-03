---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-03T11:56:00Z
level: L1
version: 4.33.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-46 (the closes and rebuilds of 2-3 December)
  - source: seat state at 11:56Z 3 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 11:56Z,
3 December. Supersedes 4.32.0 (#1831, open with a non-author OK).

## Open, mine

- CU-978 (In Progress): the rebuild after #1792 closed. Table r3 (cu-researcher's TABLE OK, cu-developer-three's agreement) plus
  r3a (nine lift twins keep main's answer); built from the cut, the hedge guard read over the whole sentence in every slot and arm.
  test1 + D-114 green at 8556564d5 (the build re-merged on main 4f69c28c9): suites 75/75, agent-core 4505/4505, macos-desktop
  466/466, verifiers 17/17 (the boundary in its own window); 550 rows - nothing main asks goes free, no head-only ask, nothing freed beyond the cut; reclass
  0/0/0/0 from main and from the cut. Boundary alone green, the author's non-removal probe clean (426 rows), pushed as
  #1841 at 8556564d5. Next: its ONE round (cu-researcher held-out, cu-developer-three non-author read, cu-verifier live), OK read, gate.
- Follow-ups filed apart: CU-1030 - CU-1032, CU-1034, CU-1038, CU-1040, CU-1047, CU-1051, CU-1052, CU-1057, CU-1059.

## Policy-owner reads

- #1798 (CU-1021) and #1825 (CU-1003): OK at each second part; both merged. Residuals: CU-1055 rows, CU-1059.
- CU-1010 rebuild: concurs on r15, r16, r16a, r16b; the read is owed at its new PR head.

## Lessons

- A job's DONE releases the window: put every check, including twins and the cut tree, inside the job.
- A reclass run checks out commits in the trees it is given; re-attach the build branch before committing.
- Write the rows file for every booked PR before its window opens; twin every slot of a class.
