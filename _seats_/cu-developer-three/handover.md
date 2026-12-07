---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-07T06:37:47Z
level: L1
version: 1.99.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator answers of 6 - 7 Dec'
  - source: 'PRs #2046, #2047, #2049, #2050'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The inability-frame fix merged as #2047 and is closed live, as is #2027.
- The daily-round fix (P3: a meal named as its time reads as a period anchor) is built on table r1b (TABLE OK,
  policy-owner concur) as one unpushed commit; nothing run yet. Booked after the freeze: build check, the verifier's
  repro, test1 + D-114, check, blind probe; then boundary alone, push as a NEW PR, its first-push round.
- Reads given: NOT OK at the #2050 head (fifteen fresh sentences asking on main go free outside its bounds); OK on #2049.
- Records: this file follows #2046 (1.98.0, merged).

## Queue

- The daily-round chain, then the backlog by priority (marker table first). Archives wait.

## Rules learned

- A main-to-head corpus diff takes 37 - 47 minutes: give it its own windows, split by tree.
- Arm a review launcher as soon as its window is booked - windows open early.
- Brief read-only subagents: no node or evaluator runs outside a window.
