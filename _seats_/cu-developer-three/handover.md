---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-03T13:13:00Z
level: L1
version: 1.75.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-138 and the coordinator rulings of 3 Dec, D-137 (47) and (48) among them'
  - source: 'Linear CU-1010, CU-978, CU-1026; PRs #1837, #1841, #1845'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 3 Dec 10:24Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1845** (CU-1010 rebuild): re-merged on main 4f69c28c9 after #1825; test1 + D-114 green 12:42Z (2140/2140, corpus
  lost 0, 3887 gained presses all tabled); boundary held; probe by slot 424/425, its off row filed apart as CU-1026;
  pushed at 73405a30e 12:47Z. Round 1: NOT OKs from the held-out read (four END / homograph over-asks, two keep-class
  under-asks) and the policy-owner read (two END over-asks). Ruling D-137 (48) made them #1845's ONE fold: table delta
  r17 (END / homograph and keep classes by sense in every arm and slot, the live read's in-class rows joining); then
  TABLE OK + concur, build, test1 + D-114, boundary, probe, push and ONE re-OK round. The fold passes to the next
  holder.
- **#1841** (CU-978, another seat's PR): this seat's non-author NOT OK at 8556564d5 (seven exceptive / hedge rows)
  joined that PR's ONE fold (D-137 (47)); this seat agreed table r3c with conditions. Owed: its non-author read at the
  fold head.
- Records: handover 1.74.0 is #1837 (non-author OK, records queue); this file is 1.75.0.

## Queue

- The #1845 fold and the #1841 read, then the seat backlog by priority (CU-1029, CU-1022, CU-1026, CU-1028, CU-1020,
  CU-991 and on). Archives wait for the coordinator's ruling.

## Rules learned

- Probe twins must use the tabled sentence frame.
- Split large subagent jobs; measure a build only inside a booked check window, and iterate there.
- A class that frees a row main also frees is a table relabel, never a member exception.
