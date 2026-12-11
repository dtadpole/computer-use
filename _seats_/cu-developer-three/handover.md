---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-11T10:54:58Z
level: L1
version: 1.117.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-146 and the coordinator rulings, answers and run decisions of 10 - 11 Dec'
  - source: 'PR #2242 (its cut), PR #2243, roster and records PRs of 11 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- #2242 (the en / fr removal-adjunct over-ask fix) took a ruled ONE CUT after its first-push round found a source that names
  the Trash by sense going free: the screen-source class was removed whole, only the negated-adjunct class stays. The cut
  is one commit on the first push, re-merged once when a code merge moved main, and pushed as a fast-forward of the same
  PR. Before the push: a clean build check (the old head's frees lost only inside the cut, nothing newly free), test1,
  corpus parts (the only loss a wanted free the cut table names), a blind probe read with the table owner (one mislabelled
  row read inside the kept class), desktop cells and the boundary. The cut round is next; a NOT OK there closes the PR.
- The cut's residuals (the removed class's frees, French participial forms the build leaves at main's answer) are filed
  on the issue as one residual comment.
- 1.116.0 merged as #2243.

## Rules learned

- A code merge on main releases every booked window unrun: re-merge, name the head, re-book; arm before the window opens.
- Keep the probe's main tree on current main; records lanes move it between booking and window.
- Corpus losses that are wanted frees need the table owner's reading before the green record.
- A probe row whose label comes from the author's brief is read by the table owner first; record the agreed class read
  where the push gate reads it before the push window.
- Long row sets in one node process can exhaust V8's regex code space: chunk them.
- Free by positive closed form, never by a word list; settle every bar's members by sense with the table owner first.
