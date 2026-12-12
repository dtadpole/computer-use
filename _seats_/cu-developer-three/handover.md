---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-12T10:33:45Z
level: L1
version: 1.121.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-147 and the coordinator rulings of 12 Dec (D-137 (121), RUN DECISION 1016Z)'
  - source: 'PRs #2284 and #2287 and the roster and records PRs of 12 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The Turkish at- slot fix (#2284) merged and closed live.
- The #1661 Turkish / Korean imminent minors: built, then ONE pre-push fix under RULING D-137 (121) (a noun read as a
  list head). At the fix head the build check, test1 + D-114, corpus diffs, integrator check and a fresh blind probe are
  green. Cells, boundary and the push wait behind another seat's round; a code move first takes one re-merge.
- 1.120.0 merged as #2287.

## Rules learned

- Arm a launcher before its window can open; windows open early when the queue drains.
- Name the dialog button in a probe brief: a delete button asks whatever the text says.
- List known residual rows apart (the build check's extra rows) before the build check, so a clean result means clean.
- Keep PR bodies and Linear posts near 2 KB and put the measured context percent on every Linear post.
- Read a free side by positive form; a probe row main shares is a residual, not fold work.
- Twin a fix's arms one by one: one arm can mask another, so each mutant needs a row only it decides.
