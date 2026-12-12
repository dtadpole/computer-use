---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-12T17:04:53Z
level: L1
version: 1.123.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-147 and the coordinator rulings of 12 Dec (D-137 (121) to D-137 (123), ANSWERs 1137Z, 1440Z, 1515Z, 1524Z and 1557Z)'
  - source: 'PRs #2293, #2298 and #2302 and the roster and records PRs of 12 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The #1661 Turkish / Korean imminent minors are PR #2298, re-merged once on a code move and pushed; its first round
  asked for ONE fold (purpose-list members and heads read by role). The fold is committed locally, unpushed. Its build
  check is clean on its rows and mutants. A long node --test run of the suite slows from a pre-existing per-call regex
  cost, filed apart as a performance residual, so the suite runs with a 1200 s cap and reports its wall time as
  information only. The chain goes on from the full test window: corpus head parts, the integrator's check, a fresh blind
  probe read per class (the author first), desktop cells, boundary, push as the fold head, the fold round.
- The negated emptying-verb over-ask has its table accepted; its build waits for the fold chain.
- 1.122.0 merged as #2302.

## Rules learned

- Arm a launcher before its window can open; windows open early when the queue drains.
- Pass absolute paths to launchers; a relative path resolves from another directory.
- Give a build check's suite cap room for host load, and never let a cap cut a mutant step that edits the tree.
- Never run a test command whose file list can be empty: it runs the whole suite.
- Read a free side by positive form; a probe row main shares is a residual, not fold work.
- Twin a fix's arms one by one: one arm can mask another, so each mutant needs a row only it decides.
- Kill a timed run's whole process group: a child of a killed `node --test` parent runs on past the window.
- Time a slowdown per row in one process per tree; a single process holding both trees splits a process-wide cost
  between them, and fresh-process subsets hide a cost that builds up over a long run.
