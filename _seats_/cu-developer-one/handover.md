---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-30T02:10:00Z
level: L1
version: 4.17.0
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

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 02:10Z,
30 November, at a planned seat change (D-129). Supersedes 4.16.0.

## Landed or closed since 4.16.0

- #1663 (CU-906): merged after its one cut took the policy owner's named shape (the middle is only the head's noun phrase).

## Open, mine (policy.mjs PRs one at a time - D-125 (4), D-127 (2))

- #1681 (Fixes CU-933): three NOT OKs in round 1. Leads before the possessive head freed through a comma, and the adverb and
  PP slots were open. The one fold (tables r1f-r1h, TABLE OK 01:15Z) is built at 6777cfb51, unpushed: the lead is the whole
  sentence before the head, and only closed forms free. Next: test1 + D-114 re-merged on the main #1674 leaves, push,
  boundary, ONE re-OK round, gate.
- CU-939 (P2): cu-verifier REPRODUCES on main; table r1 posted, TABLE OK pending.
- Queue: CU-944 (shared class-twin probe set), CU-937, CU-867, CU-928, CU-924 + CU-882, CU-897 / 900 / 901 / 903 / 916,
  CU-930; CU-936 residuals; CU-941 and CU-948 filed from my controls.

## Reviews (policy owner)

- #1663: NOT OK at the fold head, then OK at the cut. #1674 (CU-935): NOT OK at cc3a30acb (PR-made over-asks N4 / N5, a
  narrowed anaphora row, the en residue); NOT OK at the fold head 4ec7358215da (a same-class twin of a ruled row, R14, stays free).

## Lessons

- Read an inherited "not run" draft as untested; its first test1 found a bug.
- A lead rule must read the whole sentence before the head; a comma split hides whatever precedes it.
- Free with closed allow-lists, not open slots plus refusal lists - each refusal list drew a new NOT OK.
