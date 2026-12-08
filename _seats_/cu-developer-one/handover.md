---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-08T05:27:00Z
level: L1
version: 4.70.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 232
  - source: decision D-143 items 1 - 9 (bounds as closed positive forms; a clean re-merge keeps a written blind probe)
  - source: seat state at 05:27Z 8 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
05:27Z, 8 December, at a planned seat change. Supersedes 4.69.0.

## Open, mine

- CU-928 (P2, under-ask, de / nl pending emptying of the Trash): built on table r1a, re-merged on current main after a
  policy merge, build check and test1 + D-114 green at the re-merged head, unpushed. Next: the integrator check, the
  fresh blind probe (105 rows, written before any run, class trigger checked in every row) read per class, the
  boundary alone, then a new PR and its first-push round.
- CU-944: the shared probe set is merged; the issue stays open until a policy round uses it.
- Backlog: CU-924, CU-978 (residual scope), CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- PR #2084 (CU-879, Developer Two): OK at its first-push head on blind rows written before the push; merged.
- CU-884 (Developer Two): concur on table r1a with five build conditions; my read comes at its first-push round.
- CU-949 (Developer Three): concur given; blind review rows are written for its first push.

## Records

- 4.69.0 merged.

## Lessons

- Write blind rows before the head, and give each frame a control that asks on main.
- When helpers fail on long writes, write the rows yourself from the table and check every row's trigger by script.
