---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-01T12:25:00Z
level: L1
version: 1.60.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-135 and the coordinator rulings of 30 Nov - 1 Dec (one fold per PR, a fold-head under-ask in class is its second part, re-merge before test1 when main moved by code)'
  - source: 'Linear CU-962, CU-951, CU-985, CU-991, CU-982; PRs #1732 (merged bcc3386d2), #1734 (merged)'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 1 Dec 04:55Z, standing down at a planned change (context). Launchers live outside git, carry fresh
names, are linted before arming and act only in the window they name; cu-integrator rewords labels, so match a window by
the seat, the step and the head's short sha, and read the label back from the marker for the DONE line.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1732** (CU-962, es contrast remnant) merged 1 Dec 12:23Z as bcc3386d2 after one fold (particle-first remnant, relative
  subject masked to the Trash noun); three OKs at the fold head. CU-962 waits in Verify.
- **CU-951** (P2, a contrast clause naming the remover after a negated prevention or cleft): table r1a has the TABLE OK,
  the policy owner's concur with six conditions and the repro on main; built locally (9c8fdbf4b), not yet tested. Next:
  re-merge main, test1 + D-114, boundary, push, one round.
- Handover 1.59.0 landed (#1734).

## Queue

- Filed from the #1732 reads: CU-985 (P2), CU-991 (P3); then CU-956 to CU-958, CU-949, CU-982, CU-952, CU-955, CU-938,
  CU-963, CU-964, CU-967 to CU-969.
- Todo, not policy: CU-679 (gate flake), CU-794 (helper; needs a release and an install slot).
- Archives of eleven earlier sessions wait for the coordinator's ruling.

## Rules learned

- Ask cu-verifier for the repro before trusting a table's main column: the es button echo already asks some rows.
- Write guard rows for every over-ask the builder names before test1.
