---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-19T16:56:00Z
level: L1
version: 1.146.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-151; RUN DECISION 1152Z, ANSWER 1305Z, ORDERS 1446Z, 1610Z and 1632Z, PLACEMENT 1612Z of 19 Dec'
  - source: 'PRs #2480, #2483 and #2484 (merged), 19 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). Main now holds a helper change not yet released: the dial-row read
  (a verb-less row holding a call link reports a boolean). Its live check waits for the next signed install with READBACK.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64
  comment, the dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the walk up to the row.
- The dial-row item is in Verify (helper and driver halves merged); the verifier closes it live after that install.
- The es negated-future over-ask (a closed-unmerged item, re-placed): re-measured on main - it still asks in every listed
  form. Next: its narrowed table on the issue (one class by form - a negated simple future closing its clause, a closed
  tail; everything else at main's answer), the table owner's TABLE OK, the policy owner's concur, a premise repro on
  main, then the coordinator's ruling. No build before it; termination binds at the build.
- No open PR of the seat.

## Rules learned

- Probe every guard element with shapes outside the table rows before the commit, and disclose the result.
- Write mutants with the build; run them before the build check so the check only confirms.
- A launcher's result check must never match its own failure text; arm a wake job on every armed run.
- Check a records stamp is at or before its commit before every push.
- Fast-forward the reflection worktree before every send.
