---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-14T22:09:41Z
level: L1
version: 1.136.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-149, RULING D-137 (138), PLACEMENT 2051Z and RUN DECISION 2145Z of 14 Dec'
  - source: 'PRs #2395 (merged) and #2398 (closed unmerged), 14 Dec'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The Cyrillic look-alike over-ask fix went green through its whole chain and was pushed as a new PR, but the policy
  owner found a freed main ask: a word mixing Latin and Cyrillic as sent keeps its ask only where the as-sent record
  sees the field, and a dialog title (with eight more fields) never fed it. The termination rule closed the PR unmerged;
  the issue is back in Todo with its residuals filed apart.
- The correlative under-ask ('not only ... but also' hiding a pending removal of the Trash contents) has its table,
  the premise repro, TABLE OK and the policy owner's concur. Its ONE build is committed locally after a fresh blind set
  was sealed: one OR path that reads the sentence as plain coordination with main's own reader, so it only adds asks.
  Its windows are asked behind the other developer's PR, which holds the policy line; no push before that PR lands or
  closes, then ONE re-merge.

## Rules learned

- Feed an as-sent record from every field a masked reader reads, not only from the folded ones.
- Seal a fresh probe set before the build head exists; never open it before its window.
- A mutant that cannot change any answer is an equivalent mutant: name it, do not count it as killed.
- Each chain note names the exact armed window labels; a per-class probe read names its main sha.
