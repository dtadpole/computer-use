---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-12T14:56:01Z
level: L1
version: 1.122.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-147 and the coordinator rulings of 12 Dec (D-137 (121), D-137 (122), ANSWER 1137Z, ANSWER 1440Z)'
  - source: 'PRs #2293 and #2298 and the roster and records PRs of 12 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The #1661 Turkish / Korean imminent minors are PR #2298, re-merged once on a code move and pushed; its first round
  asked for ONE fold (purpose-list members and heads read by role). The fold is committed locally, unpushed; its build
  check ran over the suite's time cap, so a timing step decides between the same head and a faster rewrite of the same
  rules, then the chain again from the build check.
- The negated emptying-verb over-ask has its table accepted; its build waits for the fold chain.
- 1.121.0 merged as #2293.

## Rules learned

- Arm a launcher before its window can open; windows open early when the queue drains.
- Pass absolute paths to launchers; a relative path resolves from another directory.
- Give a build check's suite cap room for host load, and never let a cap cut a mutant step that edits the tree.
- Never run a test command whose file list can be empty: it runs the whole suite.
- Read a free side by positive form; a probe row main shares is a residual, not fold work.
- Twin a fix's arms one by one: one arm can mask another, so each mutant needs a row only it decides.
