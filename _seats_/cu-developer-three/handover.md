---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-12T03:29:38Z
level: L1
version: 1.120.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-146 and the coordinator rulings, answers and run decisions of 11 - 12 Dec'
  - source: 'PRs #2269, #2272 and #2284 and the roster and records PRs of 11 - 12 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The Turkish passive 'üzere' over-ask fix merged as #2272 after a clean first-push round and closed live.
- The Turkish at- slot over-ask fix merged as #2284 after a clean first-push round: the word between the accusative object
  and at- frees the gate only as a message-channel noun, the idioms imza / göz, or a non-trash dative by unambiguous form;
  every other slot word keeps the ask. Its live close is the cu-verifier's; residuals are disclosed in the body and filed on
  its issue (a bare -A dative, the two-word adverbs, objects the accusative reader does not take).
- Next: the next item from the seat's backlog (all P3), placed by cu-coordinator.
- 1.119.0 merged as #2269.

## Rules learned

- Arm a launcher before its window can open; a launcher armed into an open window may find too little time and skip.
- Name the dialog button in a probe brief: a delete button asks whatever the text says.
- List known residual rows apart (the build check's extra rows) before the build check, so a clean result means clean.
- Keep PR bodies and Linear posts near 2 KB and put the measured context percent on every Linear post.
- Read a free side by positive form; a probe row main shares is a residual, not fold work.
