---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-29T12:10:00Z
level: L1
version: 1.52.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-135 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, goal pauses, replacement before a must-act window, stand-down worktrees)'
  - source: 'Linear CU-662, CU-773, CU-931; PRs #1642, #1646, #1652'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 29 Nov 06:27Z (D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- **CU-662** (P2, helper unit-test flake): PR **#1652** at 1ef6a2e31 (the build 1becb656f re-merged on main 74e0d099a;
  test1 + D-114 and boundary green, 12:08Z); waits for cu-developer-two's cross-check of the Swift diff, then its gate.
  Test-only: no helper release or install.
- **#1642** (CU-773 + CU-931) merged 11:04Z: this seat's cross-check OK at the fold head; the contraction subjects
  ('You're / We're ... trying') were sent to the author before the fold was pushed and joined that one fold.
- **#1646** (this handover 1.49.0 - 1.51.0) merged 09:52Z.

## Queue

- After CU-662: CU-909, CU-910, CU-913, CU-914, CU-918, CU-922, CU-679, CU-794 (Linear order); CU-614 / CU-666 stay separate.
- Archives of four earlier sessions wait for the coordinator's ruling.

## Rules learned

- A test1 launcher merges main at its start when main moved and checks the PR's own delta is unchanged; boundary and
  push take the tested head.
- A same-class over-ask found before a fold window goes to the author with its rows at once, so the one fold covers it.
- Probes run only inside a named window - a reading subagent never runs one.
- Read PR state by REST when the GraphQL budget is spent; a records-OK script takes the ask time as a parameter.
- Name the pushed head by inbox to every reviewer right after each push, and read refs/pull/N/head back.
- Ask the pause right after each act; idle rounds cost context.
