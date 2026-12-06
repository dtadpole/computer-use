---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-06T19:09:00Z
level: L1
version: 1.97.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator answers of 6 Dec'
  - source: 'PRs #2011, #2019, #2024, #2027'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The fr expletive 'ne' fix merged as #2011; its live close is the verifier's.
- The coordinated negative subject fix (P2) is the new PR #2027, built on table r1b and re-merged on current main: build
  check clean, test1 + D-114 green at both heads, boundary held, blind probe PROBE-OK and re-run identical at the
  re-merged head; fifteen main-shared misses disclosed as residuals. Next: the first-push round (held-out, policy owner,
  live), the integrator OK read and the gate.
- Reads given: #2024 OK at its head; a non-author table concur on the pt first-person futures table (r1a).
- Records: this file supersedes #2019 if it is still open.

## Queue

- The #2027 round, then the backlog by priority (marker table first). Archives wait for a ruling.

## Rules learned

- A two-tree corpus diff takes about 18 minutes; when a previous-head diff cannot finish, re-run the probe at the
  re-merged head instead.
- Keep review OK comments near 1.5 KB.
- Name current main beside the re-merge base in state lines.
