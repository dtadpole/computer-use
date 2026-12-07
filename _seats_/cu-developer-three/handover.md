---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-07T11:27:28Z
level: L1
version: 1.100.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator answers and rulings of 7 Dec'
  - source: 'PRs #2050, #2054, #2056, #2059'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The daily-round fix (P3: a meal named as its time reads as a period anchor) is one build commit plus one test-only
  commit after the verifier's repro relabelled three keep rows (table note with TABLE OK and the policy owner's concur),
  unpushed. Build check clean (128 table rows, both routes); test1 and the suites green, the corpus diff split by tree
  (the main tree did not finish in its 35-minute window - 19,000 presses, the rate falling - so it is re-booked longer before the head tree and its check). Blind probes: the English arm valid (17 of 20 class rows
  gained, misses main-shared); the French and Italian arms re-probed in the table's own frame (p3), under a stop rule.
  Then boundary alone, push as a NEW PR with the disclosure, its first-push round.
- Reads: concur on the #2050 cut table (two riders: the closed verb sets posted in full; probe rows for the table
  owner's reading points); the non-author read at the cut head is this seat's when its author names it.
- Records: 1.99.0 = #2054 (OK, in lane); this file stacks on it.

## Rules learned

- A blind probe set must use the table's own frame and words; check that its controls ask on main before booking.
- Check every concurred test label against main.
- Corpus diffs take two windows, one per tree.
