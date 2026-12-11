---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-11T17:17:39Z
level: L1
version: 1.118.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-146 and the coordinator rulings, answers and run decisions of 11 Dec'
  - source: 'PRs #2242, #2250, #2262 and the roster and records PRs of 11 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The en / fr removal-adjunct fix (#2242) merged and closed live.
- The modal adverb slot fix is pushed as #2262, a new PR: the closed ten-adverb list becomes a class (-ly adverbs outside
  the negative and verb bounds, a by-sense set of time, frequency, linking and stance adverbs, intensifier pairs; one or two
  members). Before the push: a clean build check, test1, corpus parts (lost 0, gained 0), a blind probe with no block
  (its 23 misses are main-shared residuals, filed on the issue) and the boundary. The desktop cells at that head still
  owe a window; its first-push round is next.
- 1.117.0 merged as #2250.

## Rules learned

- Arm each launcher on the exact label cu-integrator books; never stop an armed launcher while its window may be open -
  its exit trap sends a DONE that closes the window.
- A code merge on main releases booked windows unrun: re-merge, name the head, re-book.
- Write the agreed class-read record before the push slot; count handover words before its push.
- Probe misses whose adverb-less twin is free on main too are residuals, not fold work.
