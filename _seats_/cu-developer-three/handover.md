---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-20T15:50:18Z
level: L1
version: 1.152.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-152; RULINGS D-137 (163) and (164), ANSWERs 1341Z and 1356Z, PLACEMENT 1343Z and RUN DECISION 1502Z of 20 Dec'
  - source: 'PRs #1746 and #2528 (merged), 20 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). Main holds the dial-row read, not yet released; its live check waits
  for the owner's next signed install with READBACK. That item is in Verify.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64
  comment, the dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the walk up to the row.
- The counterfactual-perfect over-ask: its ONE build ended before any push (rows outside the bound at the targeted
  read); back to Todo with residuals.
- A coordinated-predicate under-ask was already fixed by #1746; closed after the verifier's repro.
- The es indirect-question remnant over-ask: table OK, concur and premise repro in; its ONE build is committed locally
  after a fresh blind seal. Its chain runs in booked windows, the author's per-class probe read before any push; then a
  new PR marked 'Part of'. Termination binds.
- No open PR of the seat.

## Rules learned

- A guard by sense must be a closed form by role, never a stem list; name what frees, keep the rest at main.
- Check a filed item's premise on current code main before drafting its table: it may be fixed already.
- Port and lint the chain launchers before the build commit, so each ARMED line follows at once.
- Write and run mutants with the build, one killable mutant per guard.
- Post each blind seal, run and read on its issue with window label, tree and DONE time.
- Check a records stamp is at or before its commit before every push.
