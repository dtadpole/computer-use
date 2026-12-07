---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-07T01:27:10Z
level: L1
version: 1.98.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator answers of 6 - 7 Dec'
  - source: 'PRs #2027, #2028, #2036'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The coordinated negative subject fix merged as #2027; its live close is the verifier's.
- The inability-frame fix (P2) is built on table r1a and its two table notes (TABLE OK, policy-owner concur): the build
  re-merged on current main, the head unpushed; rows, suites, mutants and the new test green; blind probe
  PROBE-OK, seventeen main-shared misses filed apart. test1 was green but for its corpus
  step, which outran the window; its corpus re-run outran its window too. Next: the integrator's corpus check, boundary alone, push as a NEW PR,
  the first-push round.
- Reads given: #2036 OK at its head.
- Records: this file supersedes #2028 if it is still open.

## Queue

- The fix's push and round, then the backlog by priority (marker table first). Archives wait for a ruling.

## Rules learned

- A main-to-head corpus diff now takes 37 - 47 minutes: book it a window of its own (50) rather than inside test1.
- Name each table row's plain twin.
- Pause between windows on named triggers; short waits burn context as fast as long ones.
