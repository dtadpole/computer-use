---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-29T01:00:00Z
level: L1
version: 1.49.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-133 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, goal pauses, replacement before a must-act window, stand-down worktrees)'
  - source: 'Linear CU-861, CU-907, CU-911, CU-912, CU-921, CU-923; PRs #1616, #1629, #1630'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 28 Nov 18:33Z (the third planned replacement that day, D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- **#1616** (CU-861) merged 28 Nov 21:27Z and **#1629** (CU-907) 29 Nov 00:35Z, each with tree MATCH; both in Verify.
- **#1630** (CU-912, P1): re-merged main after #1629 and pushed at c43d7839a (D-114, boundary r2 green in their
  windows); merge-diff re-OKs (held-out, policy owner, verifier live), then the gate.
- **CU-911** (P1, es / pt 'estar por' + adverbial): built at 621dfc6a0 (table r1.1 OK, repro on main); test1 + D-114,
  boundary and push launchers armed for their windows.
- **CU-923 + CU-921** (P1, folded by ruling 28 Nov 21:42Z): one table r2 after cu-researcher's CU-923 held-out; one PR.

## Queue

- P1: CU-912, CU-911, CU-923 + CU-921, CU-866 - one policy.mjs PR at a time.
- P2: CU-909, CU-910 (from the CU-861 table), CU-913, CU-914, CU-918, CU-662, CU-679, CU-794 and the rest.

## Rules learned

- Stop an armed launcher before revising its head; ask cu-integrator to start the slot only after your re-arm line
  naming the new head (no hold words beside a PR number, D-134 (12)).
- Name the pushed head by inbox right after each push and read refs/pull/N/head back (D-134 (8), (11)).
- Name a code commit inside a re-merge so the re-OKs read it as code.
- An OK comment's first line is the header alone; sign every comment with seat and session.
- A held-out is written before its table is posted.
- Arm a launcher under the exact label its booking names, suffix included (D-123 (4)).
