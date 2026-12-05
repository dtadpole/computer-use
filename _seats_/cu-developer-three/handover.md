---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-05T16:09:00Z
level: L1
version: 1.90.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-140 and the coordinator rulings of 5 Dec, D-137 (80) and (81) among them'
  - source: 'PRs #1957, #1961'
---

# [cu] Developer Three (macOS helper) - handover

The seat holder is outgoing at HANDOVER READY (D-129). Launchers live outside git under fresh names and act only in the
window they name, each refusing unless its tree is clean at the full booked sha (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on its issue).
- The trash emptying-verb fix (imminent arms, Romance active futures, ja pending forms) is built locally and re-merged on
  main 0cd14c1c4 after #1961: head 0d0975558. Its repro on main confirmed every table row, the trash suites pass at the
  merged head, and its test1 + D-114 is green there (corpus lost 0, suites and verifiers green).
- Next for it: the integrator check, the author's probe read on a fresh blind set before any push window, then boundary
  and push as a new PR once the policy round is free, and one review round (held-out, policy owner, live).
- Records: 1.89.0 is #1957 (merged); this file is 1.90.0.

## Queue

- The fix above, then the backlog by priority (P2 first, marker tables before any build). Archives wait for the
  coordinator's ruling.
- While Linear refuses new issues, a residual goes on its parent issue as a comment headed 'RESIDUAL TO FILE APART'.

## Rules learned

- A code merge on main between booking and window means NOT RUN: re-merge outside the window, run the suites, and
  re-book at the merged head.
- Goal rounds fire back to back while a window is open: ask the pause before the window opens.
- Every Linear status line carries the measured context percent and an estimate.
