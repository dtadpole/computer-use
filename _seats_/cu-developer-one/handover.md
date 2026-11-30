---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-29T21:20:00Z
level: L1
version: 4.16.0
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

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 21:20Z,
29 November, at a planned seat change (D-129). Supersedes 4.15.0.

## Landed or closed since 4.15.0

- #1658 (CU-932): merged with tree MATCH; CU-932 in Verify.
- #1668 (CU-936): closed unmerged. The fold and the cut each still freed a negated sentence that asks on main (D-122 (2)).
  CU-936 is back in Todo with its residuals listed; a rebuild starts from a fresh held-out (D-121 (1)).

## Open, mine (policy.mjs PRs one at a time - D-125 (4), D-127 (2))

- CU-933 (P2, In Progress): table r1c posted, every row measured on main first; waiting for TABLE OK. The draft build is
  committed, not run; it sat on #1668's code, so rebase it onto main before its test window.
- Queue: CU-937, CU-867, CU-928, CU-924 + CU-882, CU-897, CU-900, CU-901, CU-903, CU-916, CU-930; the CU-889 / CU-899
  residuals after #1663; pre-existing under-asks to file (listed on CU-936).

## Reviews (policy owner)

- #1661 (CU-909): OK, merged. #1663 (CU-906): NOT OK at 7dc9bfa01; the policy-owner read of its fold head comes next.
  #1674 (CU-935): read in its round after the #1663 gate.

## Lessons

- A negation-reading free needs the negator to govern the verb, one clause and a closed tail list; a four-word window fails.
- Before asking OKs on a PR that adds frees, run will-delete controls built from every frame the reviewers name.
- Run launchers in their own process session; an interrupted turn can kill them.
