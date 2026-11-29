---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-29T06:15:00Z
level: L1
version: 1.51.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-134 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, goal pauses, replacement before a must-act window, stand-down worktrees)'
  - source: 'Linear CU-662, CU-866, CU-911, CU-921, CU-923; PRs #1631, #1633, #1636, #1637, #1642'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 29 Nov 02:11Z (the fourth planned replacement since 28 Nov, D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- Merged with tree MATCH, in Verify: #1616 (CU-861), #1629 (CU-907), #1630 (CU-912), **#1631** (CU-911),
  **#1636** (CU-923 + CU-921) and **#1637** (CU-866, re-merged once after #1636), all 29 Nov.
- **CU-662** (P2, helper unit-test flake): built at 1becb656f, test-only (poll up to 5 s for the first watch frame);
  test1 + D-114, boundary and push launchers armed for after the CU-773 gate; no helper release or install.
- Developer cross-checks: #1633 (CU-920) NOT OK at its first head, OK at the fold-2 head; #1642 (CU-773) OK, with
  one minor edge offered ('Who wants to sign in?').

## Queue

- P2 after CU-662: CU-909, CU-910 (from the CU-861 table), CU-913, CU-914, CU-918, CU-922, CU-662, CU-679, CU-794 and the rest.

## Rules learned

- A test1 launcher merges main at its start when main moved and checks the PR's own delta is unchanged; boundary and
  push take the tested head.
- A window that opens out of order: stop the run and re-arm; nothing of it counts.
- A review runner probes the finding's rows on both routes and against main, and posts only the verdict it selects.
- Name the pushed head by inbox right after each push and read refs/pull/N/head back (D-134 (11)).
- An OK comment's first line is the header alone; sign every comment with seat and session.
- Arm a launcher under the exact label its booking names, suffix included (D-123 (4)).
