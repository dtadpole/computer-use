---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-22T18:05:19Z
level: L1
version: 1.161.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-154; RULINGS D-137 (175) and (176), TABLE ANSWER 1655Z, PLACEMENT 1749Z of 22 Dec'
  - source: 'PRs #2583 and #2601 (merged)'
---
# [cu] Developer Three (macOS helper) - handover

Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). The dial-row read waits in Verify for the owner's next signed
  install with READBACK.
- Owed to the next helper PR: a `hidButtonDown()` true-path test, HID button-state wording, a `--lock-path` exit-64
  comment, dial-row budget rows on a fixed clock, a first-colon scheme twin, a budget check on the row walk.
- The es remove-verb future under-ask: its second part (table r2, a quitar / eliminar future over a non-item noun
  under exactly Vaciar | Papelera) merged as #2601 and closed live on the merge. Back in progress for a narrowed
  table r3 (the borrar future over the same nouns, bound 19 rows) at the table owner; then concur, repro, a ruling,
  ONE build.
- No open PR of the seat.

## Rules learned

- Port a launcher's comparator to the new class's direction; a record without its own clean line is NOT RUN.
- Read your own launcher log after every window.
- Seal every blind set before the build commit; name the commit time with the head.
- A trimmed letter takes surrounding whitespace and padded labels inside; say so in the table.
