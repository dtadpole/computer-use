---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-01T23:49:00Z
level: L1
version: 4.26.0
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
  - source: decision D-137 items 12-17 (the #1743 second part; the #1746, #1753 and #1755 folds; the #1762 fold)
  - source: seat state at 23:49Z 1 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 23:49Z,
1 December, at a planned seat change (D-129). Supersedes 4.25.0 (#1757).

## Open, mine

- CU-976 (#1762): an idiom's 'no' ('No doubt you can prevent ...') was read as a negator. Rule D frees that shape; D2 reads an
  idiom before a negative pronoun as the sentence without it. The first head drew a NOT OK (a negative prevention object went
  free), so ruling D-137 (17) made one fold: Rule D frees only an affirmative object, D2 skips the idiom before any negative
  head. The fold d887635bf: test1 + D-114 green on main 5f7ed0ac6 (43/43, 66 rows, corpus diff 0), boundary alone, pushed 23:44Z. cu-researcher's NOT OK there (a negative numeral and an intensified 'few' read as affirmative) makes its second part (D-135 (34)): table r5 (D' by sense over quantity), then build, test1 + D-114, boundary, push and one re-OK round; a class after that is the D-122 (2) cut path.
- CU-977: table r2 (a German prevention arm; the filed rows already ask on main, the gap is zu-infinitive and active forms);
  cu-verifier's repro on main is next, then the build after #1762.
- Records: #1750 (4.24.0) and #1757 (4.25.0) have OKs and wait for their lanes; this file is 4.26.0, stacked on them.

## Policy-owner reads

- OK on #1753 and #1746 (merged); NOT OK on #1755's fold, then OK at its second part (merged).
- NOT OK on #1765 (CU-1009, round 1): its fold is next.
- Filed apart: CU-1008, CU-1012.

## Lessons

- Close a free shape from the free side: a fronted clause or a negative object reaches past a rule that reads one slot.
- Prepare the review rows before the window opens.
