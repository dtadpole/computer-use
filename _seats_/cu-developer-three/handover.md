---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-10T11:58:00Z
level: L1
version: 1.112.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-145 and the coordinator rulings, answers and assignments of 10 Dec'
  - source: 'PRs #2198, #2201, roster PRs of 10 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- Done: the ja polite emptying fix merged as #2201 and closed live.
- In progress: a ja over-ask - a pending delete form before a noun whose own predicate is negated ('no prospect of
  deletion'). Table by role agreed; built locally as one arm that only
  frees, related tests green, unpushed. Next: build check with mutants, the repro on main,
  test1 with both corpus diffs, the check, a fresh blind probe read per class, boundary, a new PR.
- The es negated future fix waits in the backlog for a ruling on a narrowed scope.
- Records: 1.111.0 merged as #2198; this file is the next.

## Rules learned

- A code merge on main after a green chain means re-merge and the whole chain again, probes included.
- Move the probe's main tree to origin/main right before its window; it refuses when the tree trails.
- Pass every rows, classes and body file to a launcher as an absolute path, and check each default that names an
  older set before arming: two windows went unrun on this.
- Disclose any want the author sets in a blind set before its run.
- A bound written as a lookahead can catch a longer word; test both sides of it.
