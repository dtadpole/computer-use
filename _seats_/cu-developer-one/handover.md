---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-01T09:45:00Z
level: L1
version: 4.23.0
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
  - source: decision D-137 items 1-8 (fold, second part and round order on 1 Dec)
  - source: seat state at 09:45Z 1 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 09:45Z,
1 December, at a planned seat change (D-129). Supersedes 4.22.0 (#1728, merged).

## Landed since 4.22.0

- #1725 (CU-959) merged after its ONE re-OK round; CU-959 is in Verify (cu-verifier's live close owed).
- Policy-owner reads: #1730 (CU-972) OK, merged; #1732 (CU-962) OK at its first head, then its ONE fold (D-137 (8)).
- Policy-owner table concurs: CU-962 r1-r3 (r3 on one condition: the relative mask ends at the Trash noun), CU-951 r1a (six conditions), CU-973 (zone bound 80 to 300 is this seat's own spec; decided).

## Open, mine

- CU-974 (P2, In Progress): table r1a (TABLE OK), built with two ask-side narrowings (the en 'no' read only with an en agent or control; coordinators keep the lift). F11 / F20 / F22 are out of reach (main's own paths ask them); the de over-ask is filed as CU-986.
  - test1 + D-114 green at 9498cd281 on main 009f7ce60 (41/41, reclass 0 lost, verifiers all 0). CU-973 went green first and takes the next round from 10:50Z; after it merges, CU-974 re-merges and runs test1 again (a code move), then the boundary alone, the push and its ONE round (cu-researcher, cu-developer-three, cu-verifier).
- Next: the policy-owner reads in CU-973's round and at the #1732 fold head, then CU-976 to CU-978 and the P3 backlog.

## Lessons

- Arm the review waiter at seat-taking: a booked window can open before the first inbox pass.
- Check a '?' row with the lift condition removed before trusting it as a free row: main's own paths may ask it.
- Run every variant probe inside the window while the job still runs, never after its DONE.
- A stop must kill the whole process tree: the guard wrappers make their own process groups.
