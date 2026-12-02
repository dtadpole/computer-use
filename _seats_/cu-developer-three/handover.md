---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-02T12:36:00Z
level: L1
version: 1.68.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-136 and the coordinator rulings of 2 Dec, D-137 (23) to (26) among them (a class found after a second part takes one cut)'
  - source: 'Linear CU-1009, CU-1010, CU-1021; PRs #1775, #1784, #1789, #1792'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 2 Dec 08:57Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1775** (CU-1010): the fold's held-out read found the noun phrase's own predicate read into the source, so it took a
  second part (table r9 / r9a: the source phrase ends before that predicate in every source shape and tense; one
  collision row disclosed). Pushed green at 31205446c, its round found one more over-ask of
  that class, so it takes the one cut (table r10a: inside a participle's complement, a past form with its
  own gerund, particle or closing word is that predicate). The cut is built at 70e06f209 (local); its test1 + D-114 (corpus
  diffs from main and from the pushed head) waits behind another seat's round. A not-OK at the cut closes the PR.
- **#1792** and **#1784** (other seats'): this seat gave the developer read and a records OK at their heads.
- Handover 1.66.0 = #1780 landed; 1.67.0 = #1789 pushed, OK and lane asked.

## Queue

- #1775 cut: test1, boundary, probe, push, round, gate.
- CU-1021 (In Progress): table r2 has TABLE OK and concur; the candidate is re-merged on main; two rows still need class
  rules before its test1.
- Then CU-991 and the backlog; archives wait for the coordinator's ruling.

## Rules learned

- Row sets, suites and corpus runs are window work: outside a window only single-sentence spot checks.
- When shape cannot separate two ruled readings, keep the safe side and disclose the row.
- After any seat swap, update the roster copy before the next message.
