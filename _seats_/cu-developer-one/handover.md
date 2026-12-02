---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-02T06:31:00Z
level: L1
version: 4.27.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-135 items 33-35 (a green PR on main goes first; a fold's second part, then one cut)
  - source: decision D-137 items 17-21 (the #1762 fold and second part; the #1765 and #1769 folds)
  - source: seat state at 05:51Z 2 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 05:51Z,
2 December. Supersedes 4.26.0 (#1770).

## Open, mine

- CU-977 (#1773): a de prevention arm - a negated prevention subject leaves the emptying pending. Table r2; merged as
  574a2ece7 after one round (three OKs at 00e03483b). cu-verifier's live close is owed.
- CU-976 (#1762): merged as 2b4dfe893 after its second part (table r6: Rule D lifts only an affirmative whole-content object,
  closed from the free side). cu-verifier's live close is owed.
- Records: #1750 (4.24.0), #1757 (4.25.0) and #1770 (4.26.0) have OKs and wait for their lanes; this file is 4.27.0.

## Policy-owner reads

- #1769: NOT OK at ca46550fc (another removal worded off a list went free), then OK at its fold 992e81d47, merged.
- #1765: OK at 209eaf834 (not carried), OK at its second part 2f4a4a9c6, merged.
- Next: the CU-1010 PR head (concurs r1, r4, r5, r6 given), then the backlog by Linear priority (CU-978 first).

## Lessons

- Close a free shape from the free side; a list on the asking side leaks.
- Have the review rows ready before the window opens: the read's DONE releases the window, and an empty rows file means an
  empty probe.
- A launcher key matches by prefix; give each label its own key.
