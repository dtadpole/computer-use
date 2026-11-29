---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-29T18:05:00Z
level: L1
version: 1.53.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-135 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, one review round at a re-merged head, goal pauses, replacement before a must-act window)'
  - source: 'Linear CU-909, CU-929, CU-932; PRs #1656, #1658, #1661'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 29 Nov 13:56Z (D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- **CU-909** (P2, tr / ja / ko imminent passive under-ask): **#1661** merged 17:42Z (ef8799864) with tree MATCH -
  table r1 -> r1a (cu-researcher's one TABLE CHANGE, ko -기 직전), built once, merged with main in its test1 window, re-merged
  after #1658 landed, then one review round at that head: held-out, policy-owner and live OKs. Awaits Verify.
- Developer cross-checks given: **#1656** (CU-929) OK at its head, merged 14:41Z; **#1658** (CU-932) OK at the
  re-merged head, then a re-OK at the one fold head after cu-verifier's class finding, merged 16:39Z.

## Queue

- After CU-909: CU-910 (reproduces, 14:50Z), CU-913, CU-914, CU-918, CU-922, CU-679, CU-794 (Linear order);
  CU-614 / CU-666 stay separate.
- Archives of five earlier sessions wait for the coordinator's ruling.

## Rules learned

- When main moves under an open policy.mjs PR, its one review round goes at the re-merged head; no OK windows
  at the old head.
- A review probe compares each row with main; a guess about a control row is not a finding.
- A runner that cannot post keeps its window and waits for a hand verdict instead of sending DONE.
- Probe the whole class a change widens before an OK (a missed conjunction class cost #1658 a fold).
- Arm each launcher under the label the integrator booked, re-read from its START line.
- Name the pushed head by inbox to every reviewer right after each push, and read refs/pull/N/head back.
