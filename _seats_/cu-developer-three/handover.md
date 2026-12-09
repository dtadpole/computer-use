---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-09T17:43:00Z
level: L1
version: 1.108.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-144 and the coordinator rulings and decisions of 8 - 9 Dec'
  - source: 'PRs #2158, #2161, #2166'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in the window they name.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR, agreed with its reviewers: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- In progress: an es negated simple future over the Trash content asked under 'Vaciar'. Its chain was fully green on
  the earlier code main (corpus parts lost 0 / gained 0, integrator check GREEN); a code merge on main then moved the
  base, so the head was re-merged cleanly and its test1 + D-114 is green again. Next: the head corpus parts, the
  integrator check, the two blind probes read per class, boundary, a new PR.
- Review: the non-author read of a policy PR's first push is posted (OK); its main-shared rows are filed apart.
- Records: 1.107.0 merged as #2158; this file is the next.

## Rules learned

- A code merge on main after a green chain means re-merge and the whole chain again, probes included; probe at the
  re-merged head, never at a head that lacks main's newest code.
- Check a blind writer's dialog frames against main's own tests before a run; a wrong frame answers the same on both
  trees and measures nothing.
- Keep stale run outputs out of the folder the next run reads; archive them under the old head's sha.
- Ask the integrator for an ETA before pausing; pause only when the next window is 30+ minutes away.
