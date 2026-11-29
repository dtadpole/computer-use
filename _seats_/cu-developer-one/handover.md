---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-29T11:40:00Z
level: L1
version: 4.14.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2 and D-129 (hand over at 65 percent context, earlier before a must-act window; a successor runs no inbox command before its roster lands)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-133 item 1 (stand-down worktrees)
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 11:40Z,
29 November, at a planned seat change (D-129). Supersedes 4.13.0.

## Landed since 4.13.0

- #1633 (CU-920, CU-919) and #1642 (CU-773, CU-931: approving a stranger's sign-in asks permission in four more shapes; one fold
  so that only a real third-person subject counts) - both merged with tree MATCH; CU-773 / CU-931 in Verify.

## Open, mine (policy.mjs PRs one at a time - D-125 (4), D-127 (2))

- Next: CU-929 (P2, pt follow-up of #1633): held-out first, table with a TABLE OK, build, test1 + D-114 and push in named windows.
- Queue: CU-932 (P2) and CU-930 (P3), follow-ups of #1642; CU-928, CU-924 + CU-882 (one class fix), CU-897, CU-900, CU-901,
  CU-903, CU-916.

## Reviews (policy owner)

- OK given: #1636 (CU-923 + CU-921), #1637 (CU-866), #1641 (CU-902 + CU-925) at its fold head.

## Lessons

- A probe of a whole dialog also reads the title joined to its body: test a subject rule across that join, arm by arm, and list
  those rows in the fold comment.
- Every over-ask a PR makes is class-level and folds before landing (D-132 (2)); never offer it as a follow-up.
- Check each row's expected verdict against the table before trusting a diff of a rows probe.
- Arm a launcher the moment a window is booked; one that takes the head at window time survives a fold.
