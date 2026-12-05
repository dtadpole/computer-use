---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T12:37:00Z
level: L1
version: 4.52.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-80 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes, the pre-push cut and its close)
  - source: seat state at 12:37Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 12:37Z,
5 December. Supersedes 4.51.0 (merged).

## Open, mine

- CU-897 (P2, Todo): the fold's cut head was pushed with every gate green (test1, D-114, both corpus diffs, the
  check, the boundary, the unseen probe), but the held-out read found over-asks in classes the cut kept - made by the
  fold, not removed by the cut - so the PR closed unmerged under the termination rule. A narrowed scope is posted on
  the issue for the table owner: one class by form and role, a negated -mIş participle directly before the subject
  head, every other shape at main's answer. After its TABLE OK: build, the gates and push as a new PR behind CU-869.
  Residuals stay filed apart.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-913: table concurred with seven conditions (the contrast-remnant row read by class; new verbs read after main's
  pass so no main match is hidden or shortened; neighbours filed before the build). Read its head when it takes a round.
- CU-869: table concurred with seven conditions; it takes the next policy round - read its head then.

## Lessons

- A cut removes only the shapes it names: over-asks a fold made in kept classes survive it. Probe the neighbours of
  every kept class before the push, not only the classes that blocked.
- A goal round carries the whole objective: wait out short windows inside one round instead of ending it.
- A per-class parser that finds no section counts every row as missing: check its totals before trusting a zero.
