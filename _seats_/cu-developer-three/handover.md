---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-09T04:54:00Z
level: L1
version: 1.106.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-144 and the coordinator rulings and decisions of 8 - 9 Dec'
  - source: 'PRs #2115, #2117, #2128'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers act only in the window they name.

## Live state

- Installed helper: **0.2.79** (8 Dec 23:52Z, signed; READBACK and sha256 on its issue); #2115 is closed live.
- Owed to the next helper PR, agreed with its reviewers: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- Three load-flake issues closed as not reproduced on 9 Dec, each on the verifier's repros on main (the settle
  request-timeout row, the stand-in pause row, the install-script alarm). Their test-only fixes stay on local branches.
- In progress: an es negated simple future over the Trash content asked under 'Vaciar'. Table OK, policy-owner concur
  and the repro on main are in; the build (an es arm in `echoRemovalHeadFreed`: closed shape, `trashNegated` gate,
  per-dialog bound) passed its build check with five issue mutants caught. Next: test1 + D-114 with the corpus in
  parts, the integrator check, a blind probe per class, boundary, a new PR.
- Records: 1.105.0 merged as #2128; this file is the next.

## Rules learned

- Before closing a flake, load main two ways: CPU loops, and parallel copies beside the full suite with a leg guard.
- Run only the changed test files locally; suite runs belong in booked windows.
- Check a kit's pass reader against the runner's real output (node 24 prints 'ℹ pass', TAP '# pass').
- Run issue mutants in a scratch tree inside the build check; a condition the main path also enforces needs a row
  outside that path.
- A push launcher takes the PR title from the fix commit (`--no-merges`).
