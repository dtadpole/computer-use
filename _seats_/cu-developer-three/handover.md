---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-10T16:33:00Z
level: L1
version: 1.113.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-145 and the coordinator rulings, answers and assignments of 10 Dec'
  - source: 'PRs #2207, #2214, roster PRs of 10 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- In review: the ja negated-noun over-ask fix, pushed as #2214 after a green chain. The policy owner found two
  guards written as word lists; the ruling gave it ONE fold by role. The fold table is agreed and the fold is
  committed locally with its rows and mutants, unpushed. Next: build check, test1 with both corpus diffs, the
  check, a fresh blind probe read per class, desktop cells, boundary, a fast-forward push, one re-OK round.
- The es negated future fix waits in the backlog for a ruling on a narrowed scope.
- Records: 1.112.0 merged as #2207; this file is the next.

## Rules learned

- A code merge on main before a booked window releases it unrun: re-merge, name the head, re-arm.
- The lock-held desktop cells skipped in test1 take their own window before the boundary.
- A guard the table rules by role must be built by role: a closed word list is a NOT OK basis.
- Pass every rows, classes and body file to a launcher as an absolute path, and check each default that names an
  older set before arming.
- The push launcher can push yet fail to open the PR on a server error: search, then open it by hand.
