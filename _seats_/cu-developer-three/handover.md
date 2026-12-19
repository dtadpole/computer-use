---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-19T23:54:03Z
level: L1
version: 1.148.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-151; RULINGS D-137 (151) and (153), PLACEMENT 2112Z of 19 Dec'
  - source: 'PRs #2501 (merged) and #2502, 19 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). Main holds the dial-row read, not yet released; its live check waits
  for the next signed install with READBACK. That item is in Verify.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64
  comment, the dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the walk up to the row.
- The es negated-future over-ask: terminated (a stem-list guard freed kept rows); Todo with residuals, its branch kept unpushed.
- The ru 'browser' over-ask: table r2a agreed (with a no-digit / no-symbol narrowing), premise reproduced, ruling: ONE build.
  Committed unpushed, a fresh blind set sealed first; mutants killed, agent-core green. Next, in booked windows: build check,
  test1 + D-114, corpus parts, probe read, the held-out and targeted reads, then a new PR. Termination binds.
- Cross-check read on another seat's policy PR: NOT OK (freed main asks outside its table's form).
- No open PR of the seat.

## Rules learned

- A guard by sense must be a closed form by role, never a stem list.
- Run the whole agent-core suite before the commit.
- Reset a shared main tree before an exact-commit launcher.
- Write and run mutants with the build; arm a wake job on every armed run.
- Check a records stamp is at or before its commit before every push.
- When a later guard shadows a check, find an input that still reaches it.
