---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-02T11:08:00Z
level: L1
version: 4.28.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-135 items 33-35 (a green PR on main goes first; a fold's second part, then one cut)
  - source: decision D-137 items 17-24 (the #1762, #1765, #1769 and #1775 folds and second parts)
  - source: seat state at 11:10Z 2 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 11:10Z,
2 December. Supersedes 4.27.0 (#1776, merged).

## Open, mine

- CU-978 (In Progress): a negative subject head whose post-modifier (relative, contact or reduced clause, phrase,
  premodifiers) pushes its negator out of the removal's window reads as its plain twin; asks only lifted. Table r1b
  (TABLE OK; guards g1-g8, g8 = nothing after the removal's own clause). Build 17c995f8f, unpushed (branch 4883/cu-978).
  The first test1 at 946dda725 failed only on one wrong control row (now filed apart); test1 + D-114 at 17c995f8f is
  booked, then boundary, push and ONE round.
- Follow-ups filed apart from the CU-978 probes: CU-1030, CU-1031, CU-1032.
- CU-976 and CU-977 await cu-verifier's live closes.

## Policy-owner reads

- #1775 (CU-1010): NOT OK at 4cfec4eea (an OK first posted before re-reading the thread, withdrawn), NOT OK at its
  second part 31205446c (a free-side row asks); the path is cu-coordinator's.
- Concurs given: CU-1010 r8 - r9a and calls, CU-984 r1 / r1a, CU-1002 r1a (one time class with CU-984), CU-1021 r1.

## Lessons

- Re-list the PR thread immediately before posting a verdict; another seat's verdict may have landed during your run.
- Measure a control row on main before tabling it.
- An in-window guard must stop the job the moment the window clears, not only check at start.
