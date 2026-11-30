---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-30T05:40:00Z
level: L1
version: 1.54.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-134 and the coordinator rulings of 29-30 Nov (premise probe first, table OK before the build, re-repro on current main, windows with exact DONE labels, the policy.mjs line, one review round, goal pauses, replacement before a must-act window)'
  - source: 'Linear CU-910, CU-933, CU-938, CU-952; PRs #1669, #1681, #1689'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 29 Nov 18:56Z. Each change has its own worktree; launchers live outside git, carry fresh
names, are linted before arming and run only in the window their label names.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- **CU-910** (P2, MODAL_GONE read only 'will be' before 'gone / lost'): premise probe on main (class 13/13 free),
  table r1 -> r1c (two researcher TABLE CHANGEs and one author narrowing, TABLE OK), built, cu-verifier's re-repro
  on current main, then test1 + D-114 on the re-merge with #1681, boundary and push: **#1689** at 7df20de60.
  Waits for its one review round (held-out, policy owner, live) and the gate.
- Developer reads given on **#1681** (CU-933): NOT OK at its first head (period and frequency leads freed), OK at
  its one fold head.
- Handover 1.53.0 (#1669) merged.

## Queue

- After CU-910: CU-938 (the #1661 minors, P3), CU-947, CU-949, then CU-913, CU-914, CU-918, CU-922, CU-679,
  CU-794 (Linear order); CU-614 / CU-666 stay separate. CU-952 is CU-910's 'shall' residual.
- Archives of six earlier sessions wait for the coordinator's ruling.

## Rules learned

- Ask for the verifier's re-repro on current main before building on a table.
- Arm a review runner the moment the author names the head; read the thread again right before posting.
- Keep a verdict under 3 KB with the class table first, and put the real post time in every header.
- A launcher that waits behind a long queue needs a wait that covers it.
