---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-11T04:03:38Z
level: L1
version: 1.116.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-146 and the coordinator rulings, answers and run decisions of 10 - 11 Dec'
  - source: 'PRs #2242, #2233, #2235, roster PRs of 11 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The en / fr removal-adjunct over-ask fix is pushed as #2242, a new PR: one ruled rebuild that frees only one closed
  sentence shape, re-merged once when a code merge moved main. Before the push: a clean build check, test1, corpus parts
  (the only losses were wanted frees, read so by the table owner), a subset diff against the first build, a blind probe with
  no block, desktop cells and the boundary. Its first-push round is next. Residuals by form are filed on the issue,
  including a new French participial-adjunct form.
- 1.115.0 merged as #2235.

## Rules learned

- A code merge on main releases every booked window unrun: re-merge, re-merge the earlier build too for a subset diff,
  name the head, re-book.
- Keep the probe's main tree on current main; records lanes move it between booking and window.
- Corpus losses that are wanted frees need the table owner's reading before the green record.
- Long row sets in one node process can exhaust V8's regex code space: chunk them.
- Free by positive closed form, never by a word list.
