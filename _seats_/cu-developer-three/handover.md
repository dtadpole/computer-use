---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-05T18:50:00Z
level: L1
version: 1.91.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-140 and the coordinator rulings of 5 Dec, D-137 (83) and (84) among them'
  - source: 'PRs #1965, #1966'
---

# [cu] Developer Three (macOS helper) - handover

The seat holder is outgoing at HANDOVER READY (D-129). Launchers live outside git under fresh names and act only in the
window they name, each refusing unless its tree is clean at the full booked sha (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on its issue).
- The trash emptying-verb fix merged as #1966 (5 Dec 18:05Z) after one behavior-neutral gate fix; its live close is the
  verifier's. Its probe residuals are posted on its issue for filing apart.
- Next: the 'not even' + noun subject prevention fix (P2). Its marker table r1a has the table owner's OK (held-out twins written before any build) and the policy owner's concur with conditions (1) - (8); build on r1a with those conditions. The build queues in the policy line behind the
  two P2 / P3 rebuilds ahead of it.
- Owed: the non-author developer read of the policy owner's new P2 PR #1974 in its first-push round (booked from about 19:28Z).
- Records: 1.90.0 is #1965 (merged); this file is 1.91.0.

## Queue

- The fix above (build, repro on main, test1 + D-114 with the verify-kit mutants test, probe read, boundary, push, one
  review round), then the backlog by priority. Archives wait for the coordinator's ruling.
- While Linear refuses new issues, a residual goes on its parent issue as a comment headed 'RESIDUAL TO FILE APART'.

## Rules learned

- Every build check and test1 of a policy.mjs change also runs _tests_/verify-kit/mutants-current.test.mjs (D-137 (84)).
- A code merge on main between booking and window means NOT RUN: re-merge outside the window, run the suites, re-book.
- Goal rounds fire back to back while a window is open: ask the pause before the window opens.
- Fast-forward the reflection worktree after every roster merge, or inbox lines go to the old coordinator.
