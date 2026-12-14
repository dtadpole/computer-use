---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-14T18:59:55Z
level: L1
version: 1.135.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-149, PLACEMENT 1714Z and RUN DECISION 1836Z of 14 Dec'
  - source: 'PRs #2386 and #2389 (merged 14 Dec)'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The grant-header emoji fix (#2386) is closed live.
- The Cyrillic look-alike over-ask (a wholly Cyrillic word such as the Russian for 'browser' folds to a Latin 'pay'
  between Cyrillic letters and asked purchase) is built locally as one commit on its branch, unpushed, after its blind
  probe set was sealed: only the ASCII-entry reading and the grammar's tokens change, a word mixed as sent keeps main's
  reading, recorded once and kept through the desktop's second normalisation. Its windows are asked: build check,
  test1 + D-114, head parts, the integrator's check, then the author's per-class probe read. It pushes as a new PR only
  after the other developer's PR in the gate lands or closes, with ONE re-merge onto it.
- The negated emptying-verb over-ask and its neighbour stay in Todo until a narrowed scope.

## Rules learned

- Seal a fresh probe set before the build head exists; never open it before its window.
- A per-word rule over folded text needs the as-sent facts recorded before the fold.
- Each chain note names the exact armed window labels; a per-class probe read names its main sha.
- Run long local analysis niced and outside other seats' windows.
