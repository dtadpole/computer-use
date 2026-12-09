---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-09T21:47:00Z
level: L1
version: 1.109.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-144 and the coordinator rulings and answers of 8 - 9 Dec'
  - source: 'PRs #2166, #2168, #2172'
---
# [cu] Developer Three (macOS helper) - handover

Written at a natural break. Launchers act only in the window they name.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR, agreed with its reviewers: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The es negated simple future fix is back in the backlog. Its chain was green at its re-merged head (test1 + D-114,
  corpus parts lost 0 / gained 0, integrator check GREEN), but the fresh blind probe showed one main ask freed by the
  fix (a doubled final '!!' split into an in-shape sentence). Under the binding termination nothing was pushed; the
  residuals are recorded on the issue, and a rebuild waits for a ruling on a narrowed scope, table OK first.
- Next: the coordinator's pick from the backlog (all P3) - repro on main, marker table, held-out, table OK and the
  policy owner's concur before any build.
- Records: 1.108.0 merged as #2168; this file is the next.

## Rules learned

- A code merge on main after a green chain means re-merge and the whole chain again, probes included.
- A probe refuses when its main tree trails origin/main, even by records; move the tree right before each probe window.
- A blind set's want column must carry every later table answer, or the probe misreports wanted frees.
- Fast-forward the roster worktree at each seat notice, so inbox lines reach the current holder.
- Archive stale run outputs under the old head's sha before the next run reads the folder.
