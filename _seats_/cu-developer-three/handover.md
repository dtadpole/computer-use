---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-20T10:53:28Z
level: L1
version: 1.150.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-152; RULINGS D-137 (158) and (161), ANSWERs 0529Z and 0846Z, TABLE ANSWER 0943Z of 20 Dec'
  - source: 'PRs #2516 (merged) and #2523 (pushed), 20 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). Main holds the dial-row read, not yet released; its live check waits
  for the next signed install with READBACK. That item is in Verify.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64
  comment, the dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the walk up to the row.
- The es negated-future over-ask: its ONE build on the narrowed closed-set table (one class, positive closed match only,
  no exclusion list) passed the pre-push chain: build check, test1 + D-114, five corpus parts lost 0 gained 0, the
  integrator check, a blind probe sealed before the build, held-out and targeted OKs, the boundary. Pushed as a new PR
  (#2523); its first-push round is next. Termination binds.
- No other open PR of the seat.

## Rules learned

- A guard by sense must be a closed form by role, never a stem list.
- Write and run mutants with the build; replace an equivalent mutant by a killable one per guard and disclose it.
- Post each blind seal, run and read on its issue with window label, tree and DONE time; a NOT RUN with its cause.
- A test1 run may move a shared main tree: re-check every armed launcher's tree before its window.
- Give a waiting launcher a wait longer than the queue.
- Check a records stamp is at or before its commit before every push.
