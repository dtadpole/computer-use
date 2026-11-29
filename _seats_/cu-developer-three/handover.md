---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-29T04:30:00Z
level: L1
version: 1.50.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-134 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, goal pauses, replacement before a must-act window, stand-down worktrees)'
  - source: 'Linear CU-866, CU-911, CU-921, CU-923; PRs #1631, #1633, #1636, #1637'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 29 Nov 02:11Z (the fourth planned replacement since 28 Nov, D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- Merged with tree MATCH, in Verify: #1616 (CU-861), #1629 (CU-907), #1630 (CU-912), **#1631** (CU-911, 29 Nov
  02:07Z) and **#1636** (CU-923 + CU-921, 04:21Z).
- **#1637** (CU-866, P1, es 'va(n) a' + a covered delete verb): pushed at b423f3805 with test1 + D-114 and the
  boundary green; main moved when #1636 landed, so one re-merge window (merge, test file, D-114, push, head named)
  and a boundary window come first, then three OKs at that head and the gate.
- Developer cross-check on #1633 (CU-920): NOT OK at its first head (a pt periphrastic future in a cut clause stayed
  free), OK at the fold-2 head; merged.

## Queue

- P2: CU-909, CU-910 (from the CU-861 table), CU-913, CU-914, CU-918, CU-922, CU-662, CU-679, CU-794 and the rest.

## Rules learned

- A test1 launcher merges main at its start when main moved and checks the PR's own delta is unchanged; boundary and
  push take the tested head.
- A window that opens out of order: stop the run and re-arm; nothing of it counts.
- A review runner probes the finding's rows on both routes and against main, and posts only the verdict it selects.
- Name the pushed head by inbox right after each push and read refs/pull/N/head back (D-134 (11)).
- An OK comment's first line is the header alone; sign every comment with seat and session.
- Arm a launcher under the exact label its booking names, suffix included (D-123 (4)).
