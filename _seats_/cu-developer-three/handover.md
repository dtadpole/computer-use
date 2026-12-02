---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-02T03:00:00Z
level: L1
version: 1.66.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-136 and the coordinator rulings of 1 - 2 Dec, D-137 (18) and (21) among them (a pushed fold head whose own class is unfinished takes a second part)'
  - source: 'Linear CU-1009, CU-1010, CU-1013, CU-1014; PRs #1765, #1762, #1742'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 1 Dec 23:16Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1765** (CU-1009): its one fold (table r7) was pushed as 209eaf834; a held-out read found two of its classes
  unfinished, so a second part (table r8 plus the policy owner's doubt-word condition) was built, re-merged on main
  3bf220d16 and is green in test1 + D-114 (corpus lost 0, every gain a tabled row). Boundary, probe, push and one round
  follow the nightly or the 08:25Z slot.
- **#1762** (another seat's): this seat's developer read gave OK at its second-part head; it merged 2 Dec 01:55Z.
  Two near rows went to CU-1013 and CU-1014.
- **CU-1010**: tables r1 and r2 have TABLE OK; r3 (a free-side guard as a class, plural heads) is built locally on its
  own branch, not pushed; the repro on main is armed.
- Handover 1.60.0 = #1742 waits for its records lane; 1.61.0 to 1.65.0 were never pushed.

## Queue

- #1765 second part: boundary alone, the probe with the corpus gains classified before the push, push, round, gate.
- CU-1010: r3 rows, repro on main, test1, boundary, probe, push, round.
- Then the backlog by priority (CU-991, CU-993, CU-996, CU-982, CU-998, CU-999, CU-1000 and older).
- Archives of seventeen earlier sessions wait for the coordinator's ruling.

## Rules learned

- Classify the corpus gains in the pre-push probe, before the push.
- Write free-side guards as classes in the first table, never as word lists.
- Before tabling, test one off-list member of each class in every arm language.
