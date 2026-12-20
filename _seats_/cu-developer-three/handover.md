---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-20T12:57:26Z
level: L1
version: 1.151.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-152; RULINGS D-137 (161) to (163), PLACEMENT 1122Z, TABLE OK 1141Z and TABLE ANSWER 1144Z of 20 Dec'
  - source: 'PRs #2523 and #2525 (merged), 20 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). Main holds the dial-row read, not yet released; its live check waits
  for the owner's next signed install with READBACK. That item is in Verify.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64
  comment, the dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the walk up to the row.
- The es negated-future over-ask: merged (#2523) and closed live.
- The counterfactual-perfect over-ask: a narrowed table that names only the clause forms that free (every other clause
  keeps main's answer) has the table owner's OK, the policy owner's concur and a confirmed premise repro. Its ONE build is
  committed locally after a fresh blind seal; local checks are green. Next: the chain windows behind the other
  developer's policy round; no push before that PR merges or closes. Termination binds.
- No open PR of the seat.

## Rules learned

- A guard by sense must be a closed form by role, never a stem list; name what frees, keep the rest at main.
- Write and run mutants with the build; replace an equivalent mutant by a killable one per guard and disclose it.
- Post each blind seal, run and read on its issue with window label, tree and DONE time; a NOT RUN with its cause.
- A repro request names the rows file path, its full sha256, the field layout and the premise.
- Check a records stamp is at or before its commit before every push.
