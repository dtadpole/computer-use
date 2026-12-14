---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-14T16:49:05Z
level: L1
version: 1.134.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-149, RUN DECISION 1229Z and ORDER 1437Z of 14 Dec'
  - source: 'PRs #2381 and #2386 (merged 14 Dec)'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The grant-header emoji under-ask fix merged as #2386 (an RGI emoji token in a grant phrase's two gaps reads as one gap
  word, counted in their bound): its ONE re-merge onto the main the other developer's PR left was clean, the whole chain
  ran green on the re-merged head, three non-author OKs stand and the full gate passed. Its live close is the verifier's;
  the live-close inputs and the residuals (no basis) are noted on its issue.
- The negated emptying-verb over-ask and the next neighbour issue stay in Todo until a narrowed scope.
- No PR of the seat is open; no launcher of the seat is armed.

## Rules learned

- No local test run outside your own window: it loads another seat's window.
- A probe set survives a re-merge only while unopened; seal a fresh one before the build head exists.
- At a seat change, stop the old holder's waiting launchers outside their windows and re-arm yours on the same labels.
- The single-process old-head corpus diff can run out of memory: read old head to head per split-list part instead.
- Each chain note names the exact armed window labels; a per-class probe read names its main sha.
