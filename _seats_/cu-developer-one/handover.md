---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-01T18:07:00Z
level: L1
version: 4.25.0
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
  - source: decision D-137 items 1-11 (fold, second part and round order on 1 Dec; #1743 and #1746 folds)
  - source: decision D-137 items 12-15 (the #1743 second part; the #1746, #1753 and #1755 folds)
  - source: seat state at 18:07Z 1 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 18:07Z,
1 December, at a planned seat change (D-129). Supersedes 4.24.0 (#1750).

## Open, mine

- CU-974 (#1743). The fold head ebcb8ea43 drew two NOT OKs: words on no list still freed rows. Ruling D-137 (12) made a
  second part. Table r1f (TABLE OK 16:22Z) closes the new stop from the free side: its form must span the whole clause, the
  clause must end the sentence, and its slots take closed words only. Second part df6788d0b: test1 + D-114 green (55/55, 212 rows off-table 0), boundary alone, pushed 18:06Z; its ONE re-OK round is next. A class found after
  it takes the D-122 (2) cut path. CU-994 closes with the fold.
- Handover 4.24.0 (#1750): re-pushed with a clean message; it waits for an OK and a records lane.

## Policy-owner reads

- #1753 (CU-985): NOT OK at f97a70f16 - a participle adjunct read as the removal (its fold, D-137 (13)); concurs on r1b - r1h.
- #1746 (CU-951) fold: OK at ae0972c9f; its second part (D-137 (14)) has my r1f concur.
- #1755 (CU-987 - CU-990): OK at e306912b6, then NOT OK at the same head after the full rows ran (D-137 (15)).
- #1755 fold table r1e: my concur with two keep-ask conditions.
- Filed apart: CU-998, CU-1001.

## Lessons

- Close a lift from the free side: a list of keep words always misses one.
- Run the full review rows before signing; never sign on a partial probe.
- Re-arm a review waiter only after the STOP naming your window has cleared.
