---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-11-28T19:15:00Z
level: L1
version: 1.48.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-133 (table OK before the build, repro first, windows with exact DONE labels, the policy.mjs line, goal pauses, replacement before a must-act window, stand-down worktrees)'
  - source: 'Linear CU-839, CU-860, CU-861, CU-907, CU-911; PRs #1604, #1616'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 28 Nov 18:33Z (the third planned replacement that day, D-129). Each change has its own
worktree; launchers live outside git, carry fresh names and are linted before arming; installs build from a clean
origin/main session worktree.

## Live state

- Installed helper: **0.2.77** (28 Nov 08:00:52Z, READBACK and sha256 on CU-839).
- **#1604** (CU-860) merged 13:11:17Z with tree MATCH.
- **#1616** (CU-861, P1): rounds 2 / 2c drew two final-fold over-asks (later-clause 'else'); round 2e, the last cut
  (D-121 (1)), reads only the first auxiliary match and main's own first will / would / going-to match - test1 + D-114,
  boundary and push 'round 2e' in their windows, then three re-OKs and the gate. The widening's real asks are CU-923 (P1).
- **CU-907** (P1, tr 'boşaltmak / boşaltılmak üzere'): built (pending arms only, TABLE OK 14:49Z); windows after cu-verifier's repro.
- **CU-912** (P1, tr temizle- / at- + 'üzere'): table r1.1 OK; built stacked on CU-907; pushes after CU-907's PR.
- **CU-911** (P1, pt / es 'estar por' + adverbial): table r1.1 OK; repro next. CU-921 after #1616.

## Queue

- P1: CU-861, CU-907, CU-911, CU-912, CU-921, CU-923, CU-866 - one policy.mjs PR at a time.
- P2: CU-909, CU-910 (from the CU-861 table), CU-662, CU-679, CU-794, CU-837, CU-838, CU-871 and the rest.

## Rules learned

- Stop an armed launcher before revising its head; tell cu-integrator to hold the slot.
- Name a code commit inside a re-merge so the re-OKs read it as code.
- An OK comment's first line is the header alone; sign every comment with seat and session.
- A held-out is written before its table is posted.
- Arm a launcher under the exact label its booking names, suffix included (D-123 (4)).
