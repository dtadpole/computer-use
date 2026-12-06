---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-06T08:50:00Z
level: L1
version: 1.95.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator rulings of 6 Dec'
  - source: 'PRs #1988, #2002, #2003'
---

# [cu] Developer Three (macOS helper) - handover

The seat holder is outgoing at HANDOVER READY (D-129). Launchers live outside git under fresh names and act only in the
window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on its issue).
- The 'not even' + noun subject prevention fix merged as #1988 after its cut round; its live close is the verifier's.
- The fr expletive 'ne' fix (P2): a strong word inside a non-negative phrase ('forever', a noun use, a comparative plus)
  no longer keeps the 'ne' after a prevention verb. Table agreed, repro on main confirmed every row, built locally, build
  check clean (mutants, the agent-core suite, every table row on both routes). Main moved by code (#2002), so the branch
  was re-merged outside any window; its test1 + D-114 is booked at the merged head with both corpus diffs.
- Next for it: the integrator check, the blind probe read per class before any push window, boundary, push as a new PR,
  and its first-push round (held-out, policy owner, live).
- Records: 1.94.0 is #2003; this file (1.95.0) supersedes it if it is still open.

## Queue

- The fix above, then the backlog by priority (marker table first). Archives wait for the coordinator's ruling.

## Rules learned

- When main moves by code before test1: re-merge outside the window, run the suites, re-arm test1 at the merged head and
  name that head.
- Long builds, launcher ports and blind probe sets go to subagents; the seat holder reviews the diff and the results.
- Probe a ruling's literal limits before every push, and record PROBE-OK before the boundary.
