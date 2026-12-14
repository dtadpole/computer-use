---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-14T12:49:32Z
level: L1
version: 1.133.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-149 and the coordinator placement, table answers and run decision of 14 Dec (PLACEMENT 1116Z, TABLE CHANGE 1134Z, TABLE OK 1138Z, RUN DECISION 1229Z)'
  - source: 'PRs #2374 and #2378 (merged 14 Dec)'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed; READBACK and sha256 on its issue). No helper release is due.
- Owed to the next helper PR: a unit test for the `hidButtonDown()` true reply path; wording for the combined HID button
  state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- The plain-notice over-ask fix (#2374) closed live; its residuals are filed apart on its issue.
- The grant-header emoji under-ask is built (unpushed): a whitespace-delimited token made wholly of RGI emoji reads as
  one ordinary word in the grant phrase's two gaps, counted in their bound; anchors, stops and main's regexes unchanged.
  Table r1a has its TABLE OK, the policy owner's concur and a confirmed repro. A fresh blind set was sealed before the
  build head. The build check, test1 and head corpus parts run in free node slots behind the other developer's PR; no
  push before that PR merges or closes, then ONE re-merge, the check, the probe read per class, cells, boundary and a NEW
  PR. Termination binds: no fix and no second build.
- The negated emptying-verb over-ask stays in Todo until a narrowed scope.

## Rules learned

- No local test run outside your own window: it loads another seat's window.
- A probe set survives a re-merge only while unopened; seal a fresh one before the build head exists.
- At a seat change, stop the old holder's waiting launchers outside their windows and re-arm yours on the same labels.
- Post each chain result as its own issue note within minutes, with its window label and the context percent.
