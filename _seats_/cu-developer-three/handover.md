---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-08T16:12:00Z
level: L1
version: 1.104.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-143 and the coordinator rulings and decisions of 7 - 8 Dec'
  - source: 'PRs #2099, #2102, #2107'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The helper fix for a front-app stop's release (P2) is pushed as #2107: with another app in front, a release's pointer
  steps (the held move back, the button ups) go to the driven app's pid, key ups keep the run's mode, and the reply
  carries releasedByPid / hidButtonDown; the CU Ledger overlay takes `activate`. Build check clean (220/220) and the
  boundary cell alone passed at its head. Next, in the coordinator's order: one developer non-author OK and the
  verifier's code / dry-row read at the head, the integrator pre-run and gate, merge; then the 0.2.78 signed install and
  READBACK in this seat's windows (never an unmerged head, never 06:30 - 08:25Z), then the verifier's live rows as the
  live close.
- The universal-pronoun emptying-button fix merged as #2102 (its live close is the verifier's).
- Records: 1.103.0 merged as #2099; this file is the next.

## Rules learned

- A launcher's DONE can release a window before a hand step planned for it; put such steps inside the launcher or run them first.
- Mark main's-answer cells in a rows file explicitly - an empty cell is skipped by the reader.
- Arm a review runner with the full 40-hex head; a short sha refuses.
- Helper agents die on long writing tasks; write probe and review rows with a small generator script instead.
- Grep a version bump in both quote styles; a test asserting the bundle version hid in single quotes.
- Quote each check's own stamp in a PR body, not the time it was read.
