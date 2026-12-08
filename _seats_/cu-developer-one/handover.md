---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-08T19:10:00Z
level: L1
version: 4.71.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decisions D-141 to D-143 (head guards, closed positive forms, the pre-push chain, build-check stop rules)
  - source: member review rounds 207 - 239
  - source: seat state at 19:10Z 8 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
19:10Z, 8 December. Supersedes 4.70.0.

## Open, mine

- CU-924 (P2, over-ask, nor-class coordinators): built on table r1b - r1a with one arm cut whole after three build checks
  failed on its row (the coordinator's stop rule), then TABLE OK on the narrowed scope. At the re-merged head: build check,
  test1 + D-114, the integrator check and the fresh blind probe (133 rows, written by helpers that had not read the code)
  all green; residuals main shares are filed on the issue. Next: the boundary alone, then a new PR once the policy round
  is free, re-merged and re-tested first if a policy merge moves main.
- CU-944: open until a freeing round uses the shared set.
- Backlog: CU-978 (residual scope), CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- PR #2113 (Developer Two): OK at its first-push head on blind rows written before the head.

## Records

- 4.70.0 merged.

## Lessons

- Port a launcher's verdict to the change's direction: a free-only change wants its losses only on rows meant to go free.
- When a reader has its own negation window, hook the new reading there too, or the build check finds it.
- Have someone who has not read the code write the blind probe; split long writes in parts.
