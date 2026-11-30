---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-30T18:40:00Z
level: L1
version: 1.57.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-135 and the coordinator rulings of 30 Nov (one fold per PR, the D-122 (2) cut path after a fold-head over-ask, a records-only main move needs no re-merge)'
  - source: 'Linear CU-947, CU-962 to CU-964, CU-968, CU-969; PRs #1705, #1707'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 30 Nov 14:16Z. Launchers live outside git, carry fresh names, are linted before arming and act only
in the window their exact label names.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1705** (CU-947, In Progress): round 1 drew two NOT OKs for in-class under-asks; its one fold (tables r2 and r2a,
  TABLE OK 14:00Z on r1a, then 17:18Z and 17:25Z) made the remnant a class per arm language. The fold head drew a
  NOT OK for an over-ask it introduced (a non-removal participle before the additive), so the PR is on the cut path:
  one cut, built locally, then test1 with corpus diffs main to cut and fold to cut, push, boundary, one re-OK round
  and the gate. A NOT OK at the cut closes the PR.
- **#1707** (CU-941 + CU-948, cu-developer-one): this seat's developer read was NOT OK at its first head (in-class
  connectives, placement and wording); its fold follows #1705.

## Queue

- CU-956 to CU-958, CU-949, CU-951, CU-952, CU-955, CU-938, then CU-962 to CU-964, CU-968 and CU-969 (filed today).
- Archives of eight earlier sessions wait for the coordinator's ruling.

## Rules learned

- Ask the integrator to book the boundary before the push when the push launcher needs a green boundary.
- Arm launchers so their arm checks pass before test1 runs; the window-time checks still bind.
- An additive-alone remnant needs a guard against a participle before it.
