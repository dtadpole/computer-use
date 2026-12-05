---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-05T01:57:00Z
level: L1
version: 1.86.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-139 and the coordinator rulings of 4 - 5 Dec, D-137 (68) to (76) among them'
  - source: 'PRs #1906, #1916, #1920'
---

# [cu] Developer Three (macOS helper) - handover

The seat holder is outgoing at HANDOVER READY (D-129). Launchers live outside git under fresh names and act only in the
window they name, each refusing unless its tree is clean at the full booked sha (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on its issue).
- **#1906** (this seat's, CU-1064; pushed head 2c9266840) is in its ONE fold under RULING D-137 (68), table r1c with the
  policy owner's conditions C1-C3. Local fold head 020ac3526 (unpushed): the fold, two pre-push class fixes found by blind
  probes, a records-only re-merge. Build check clean; the first test1 was green before class fix 2.
- Next for #1906: test1 and D-114 at 020ac3526, the integrator check, the probe read on a fresh blind set (every row
  carrying the class trigger, read per class), boundary, push, ONE re-OK round.
- **#1916**: this seat's non-author read waits for its next fold head; fresh blind twins are ready.
- Records: 1.85.0 is #1920 (merged); this file is 1.86.0.

## Queue

- The #1906 fold to its gate, the #1916 read, then the backlog by priority. Archives wait for the coordinator's ruling.

## Rules learned

- A blind probe only counts when every row engages the class; regenerate it after each fix it informed.
- Read the window marker before stopping any launcher.
