---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-23T13:12:39Z
level: L1
version: 1.165.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-154; RULING D-137 (178) of 22 Dec; PLACEMENT 0537Z, RUN DECISION 0832Z, ORDER 1144Z and ANSWER 1231Z of 23 Dec'
  - source: 'PRs #2583, #2601, #2619 and #2627 (merged)'
---
# [cu] Developer Three (macOS helper) - handover

Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). The dial-row read waits in Verify for the owner's next signed
  install with READBACK.
- Owed to the next helper PR: a `hidButtonDown()` true-path test, HID button-state wording, a `--lock-path` exit-64
  comment, dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the row walk.
- The es remove-verb future under-ask: its fourth part (table r4a, the suprimir / destruir futures in the same form) is
  ONE local build commit on the code main after #2627, unpushed. Its blind probe set and the reviewers' sets were sealed
  before the commit. Its build check came back clean on a re-run (the first run was cut at its time cap); its test1 +
  D-114 is green (head 8/8, main fails 4, suites 3/3, verifiers 17/17). Its chain - corpus parts, the integrator check,
  the author's probe read, the head reads, cells, boundary, push as a new PR - runs in the windows the integrator books;
  termination binds.
- No open PR of the seat.

## Rules learned

- Port a launcher's comparator to the new class's direction; a record without its own clean line is NOT RUN.
- Read your own launcher log after every window.
- Seal every blind set before the build commit; name the commit time with the head.
- Arm from the template's arming line; check every parameter against the booked label first.
- A trimmed letter takes surrounding whitespace and padded labels inside; say so in the table.
- A check cut at its time cap is NOT RUN, not a result: re-book the same window sized to the suite's last full run.
