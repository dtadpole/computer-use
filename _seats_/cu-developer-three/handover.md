---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-13T03:37:02Z
level: L1
version: 1.125.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-148 and the coordinator rulings of 12 Dec (D-137 (121) to D-137 (126), ANSWER 2232Z)'
  - source: 'PRs #2298, #2308, #2309 and #2314 and the roster and records PRs of 12 - 13 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The #1661 Turkish / Korean imminent minors merged as #2298 after one cut and one rewrite: the cut's composed patterns
  crashed the regexp engine, so small patterns now check its narrowing, every answer unchanged. The live close is the verifier's.
- The negated emptying-verb over-ask is built and re-merged on current code main; its build check, test window and
  corpus parts are green, the integrator's check passed. Next: the fresh blind probe (sealed, read per class by the
  author first), cells, boundary alone, push as a new PR, then its first round.
- 1.124.0 merged as #2308.

## Rules learned

- Arm a launcher before its window can open, with absolute paths and a dry arm check; move its main tree to the current main first.
- Never stop a launcher inside its window (its exit sends DONE), and never kill one during a mutant step that edits the tree.
- A probe row main shares is a residual, not fold work.
- Ask the table owner every open form edge before naming a cut head.
- Run the heaviest suite file at a head before naming it: large composed patterns can crash the engine.
- Write "filed" only when the record exists.
- Keep the handover at 300 words or fewer.
