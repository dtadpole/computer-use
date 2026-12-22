---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-22T00:34:53Z
level: L1
version: 1.159.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-154; RUN DECISION 2133Z, ANSWER 2150Z, CORRECTION 2151Z and TABLE ANSWER 2356Z of 21 Dec'
  - source: 'PRs #2579 and #2583 (merged), 21 - 22 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written after a merge, at a quiet point. Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). The unreleased dial-row read waits in Verify for the owner's next
  signed install with READBACK.
- Owed to the next helper PR: a `hidButtonDown()` true-path test, HID button-state wording, a `--lock-path` exit-64
  comment, dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the row walk.
- The es retirar / sacar future under-ask: one closed-form build inside table r1 ran its whole chain clean (build
  check, test1, targeted read, corpus parts lost 0 gained 0, a blind probe with nothing outside the bound moved, the
  table owner's head read, cells, boundary) and merged as #2583, a 'Part of' PR. Next: the verifier's live close on
  main, then back to Todo with its residuals named (other emptying buttons and titles, older cells outside the
  table's letter, three probe controls free on main and head alike).
- No open PR of the seat.

## Rules learned

- A check launcher ported from another class must read the new class's direction (free -> ask here, not
  ask -> free); a record without its own clean line is NOT RUN, and no record is read by hand.
- A launcher's DONE may reach only the integrator and the coordinator: read its own log after every window.
- A blind control that is free on main and head alike is a premise miss - filed apart, never a termination.
- Every blind set and read kit is sealed before the build commit, and the commit time is named with the head.
