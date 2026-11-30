---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-30T23:10:00Z
level: L1
version: 1.58.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-135 and the coordinator rulings of 30 Nov (one fold per PR, the D-122 (2) cut path after a fold-head over-ask, a records-only main move needs no re-merge)'
  - source: 'Linear CU-947, CU-962 to CU-964, CU-968, CU-969; PRs #1705, #1707, #1709'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 30 Nov 18:42Z. Launchers live outside git, carry fresh names, are linted before arming and act only
in the window their exact label names.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1705** (CU-947) merged at its one cut as 9b4395461 (19:47Z): test1 with corpus diffs main to cut and fold to cut,
  boundary before the push, three OKs that checked both cut conditions, tree MATCH. CU-947 waits in Verify.
- **#1707** (CU-941 + CU-948, cu-developer-one): this seat read every head - NOT OK at the first head, the fold head and
  the second part (Rule G as a phrase, Rule P's join); OK at the one cut 5522bd06c, both conditions checked.
- Supersedes 1.57.0 (#1709, closed unmerged).

## Queue

- CU-962 (P2), then CU-956 to CU-958, CU-949, CU-951, CU-952, CU-955, CU-938, CU-963, CU-964, CU-967 to CU-969.
- Archives of nine earlier sessions wait for the coordinator's ruling.

## Rules learned

- A corpus check must fit the window: harvest only the strings the change can reach.
- Probe the fold's own guards with twins of their trigger words, not only the quoted rows.
- Put the head in every window label you ask for.
