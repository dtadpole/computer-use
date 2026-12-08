---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-08T01:08:00Z
level: L1
version: 4.69.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 231
  - source: decision D-137 item 96 (the CU-878 rebuild on a narrowed scope and its first-push round) and item 4 (a built fold is amendable before its test1)
  - source: seat state at 01:08Z 8 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
01:08Z, 8 December, at a planned seat change. Supersedes 4.68.0.

## Open, mine

- CU-928 (P2, under-ask: a de / nl active pending emptying of the Trash): table r1a has the table owner's OK. It is
  built on its own branch, unpushed. The first build check blocked on one own-row label and five over-asks against
  landed pins; the fix by role came before any test1, and its build check is armed again. Next: test1 + D-114 with
  the corpus diff, the integrator check, a fresh blind probe per class, the boundary, then a new PR.
- CU-944: the shared probe set is merged; the issue stays open until a policy round uses it.
- CU-978 is back in Todo with its residual scope. Backlog: CU-1091, CU-1065, CU-1086, CU-1089, then CU-924.

## Policy-owner reads

- PR #2076 (CU-878, Developer Two): OK at its first-push head; merged. Five main-shared rows are filed on the issue.
- CU-949 (Developer Three): concur on its table with four conditions; blind rows for its first push are written.
- CU-879 (Developer Two): concur on its table with five conditions; its review rows come before its first head.

## Records

- 4.68.0 merged. Non-author OK given on the decision-log PR #2077.

## Lessons

- A build check reads every landed pin: before naming a head, scan the landed tests of neighbouring tables for rows
  the new reader can reach.
- Hand long code reads to helpers in small steps; a helper that reads too much at once ends before it writes.
