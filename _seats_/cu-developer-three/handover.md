---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-03T10:16:00Z
level: L1
version: 1.74.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-138 and the coordinator rulings and orders of 3 Dec, D-137 (46) and ORDERs 0549Z / 0918Z among them'
  - source: 'Linear CU-1010, CU-1021, CU-978; PRs #1798, #1830'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 3 Dec 05:37Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1798** (CU-1021): the second part with its pre-push class completion passed test1, the boundary and the non-removal
  probe, took the round with three non-author OKs and merged. The issue waits on the verifier's live close; the readers'
  residuals are filed apart.
- **CU-1010 rebuild** (In Progress, not pushed): table r15 from the closed cut's residuals, the researcher's change taken
  whole as r16, two measured relabel rounds agreed by both reviewers. Built from the cut tree with its member lists
  replaced by per-arm classes; a booked fix check took it from 38 rows off to none; the verifier's repro confirmed every
  tabled row on main; test1 + D-114 is green on the local branch. Next: re-merge on the main the round ahead of it
  leaves, test1 again, then boundary, probe, a new PR and one round.
- Records: handover 1.73.0 merged.

## Queue

- The CU-1010 windows behind the current round; the non-author read of the CU-978 rebuild when it is pushed; then the
  backlog by priority. Archives wait for the coordinator's ruling.

## Rules learned

- Probe twins must use the tabled sentence frame.
- Split large subagent jobs; measure a build only inside a booked check window, and iterate there.
- A class that frees a row main also frees is a table relabel, never a member exception.
