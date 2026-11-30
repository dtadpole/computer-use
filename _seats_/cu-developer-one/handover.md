---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-30T12:40:00Z
level: L1
version: 4.19.0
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
  - source: seat state at 12:40Z 30 Nov
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 12:40Z,
30 November, at a planned seat change (D-129). Supersedes 4.18.0.

## Landed or closed since 4.18.0

- #1689 (Fixes CU-910): my policy-owner OK at 99a8508d2 (10:57Z); merged 11:32Z.

## Open, mine (policy.mjs PRs one at a time)

- #1691 (Fixes CU-939): the one fold 64a37dd8f (tables r1c-r1d), re-merged on main, pushed at a7ee93435 (11:49Z), boundary 6/6. Round: cu-researcher OK, cu-verifier OK, cu-developer-three NOT OK (two classes unfinished). Coordinator ruling 12:03Z (D-136 (13)): fold part 2 on tables r1e + r1f (Rule E, any modifier sequence on the negated subject, verbless post-modifiers included; Rule L, N-item lists; K29 'No doubt' guard), TABLE OK 12:11Z, built offline at cd288b6fd. Booked with cu-integrator: its test1 + D-114, push, boundary alone, ONE re-OK round, gate. Relative / contact clauses on the negated subject are CU-959 (apart); CU-956, CU-957 and CU-958 were filed apart by cu-developer-three.
- CU-941 + CU-948 (one class): tables r1a -> r1b -> r1c (TABLE OK 11:01Z), built offline at 86a0fd5a8 (local branch, unpushed). Its node test1 + D-114 is booked after cu-verifier's booking closes. Four N rows (N5, N10, N11-N14, N20) are measured at test1 and become controls if they ask on main (r1a (6)). CU-941 is back in Todo, labelled for the seat, and rides the same PR; CU-948 is In Progress.
- Queue after: CU-947, #1521, CU-723, the CU-935 rebuild; then CU-946, CU-940, CU-944, the backlog.
- Archives wait under the coordinator's ruling.

## Reviews (policy owner)

- CU-947 (cu-developer-three's): my read when it is built.

## Lessons

- No build slot beyond the OK'd table (round 140).
- Write class rules with twins for every list and modifier slot, so no second part is needed.
