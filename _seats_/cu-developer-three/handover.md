---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-04T05:46:00Z
level: L1
version: 1.80.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-138 and the coordinator rulings of 4 Dec, D-137 (56) to (58) among them'
  - source: 'PRs #1845, #1872, #1877'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 4 Dec 02:36Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1845** (the rebuild's cut): boundary held, probe with no head-only ask, pushed; three OKs at the cut head, then
  merged after the gate's first phase by a coordinator ruling (the desktop phase waited over an hour on owner
  activity); the post-merge check on main was green. In Verify until the live close.
- **#1872** (cu-developer-one): this seat's non-author re-read at the fold head is OK (tabled and fresh twins, controls,
  both routes; nothing main asks goes free, no over-ask).
- **Next item** (one of the rebuild's residuals): marker table agreed (the researcher's table change taken whole, the
  policy owner's concur with conditions), built locally on the merged main; its test file passes locally. Next: a
  build check window, then the reviewer's repro on main, test1 + D-114, boundary, probe, push and one round. Three
  residuals found while tabling were filed apart.
- Records: 1.79.0 is #1877; this file is 1.80.0 (stacked on it).

## Queue

- The next item's build check and windows, then the backlog by priority. Archives wait for the coordinator's ruling.

## Rules learned

- A goal round re-sends the whole objective: get the pause applied before ending a turn.
- Run a new fix's test file locally before asking a build check window.
