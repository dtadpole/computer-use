---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-07T22:23:38Z
level: L1
version: 1.102.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-142 and the coordinator rulings and decisions of 7 Dec'
  - source: 'PRs #2068, #2071'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The daily-round fix merged as #2071 after a clean re-merge (no hand-resolved hunk, so the earlier blind probe carried):
  test1 and the suites green, the corpus parts lost nothing, three non-author OKs, a fresh full gate. It waits for the
  verifier's live close; its residuals are filed on its issue.
- Next fix (P2): an emptying button whose object is the universal pronoun ('Empty all', 'Vider tout', 'Alles leeren')
  reads as emptying. Marker table r1b (98 rows) has the table owner's OK and the policy owner's concur with four
  conditions (paradigm forms, every caller pinned, out-of-class shapes disclosed, a two-sided blind probe). The build is
  one local commit, unpushed and not yet run: its build window and the verifier's repro on main are booked at the queue
  end; then build check with the mutants, test1 with the corpus diff, the integrator check, the probe, boundary, a NEW PR.
- Records: 1.101.0 merged as #2068; this file is the next.

## Rules learned

- Fetch a PR head into a named ref; a later plain fetch overwrites FETCH_HEAD.
- A push launcher that demands a probe at the exact head needs an explicit, checked carry rule for a clean re-merge.
- Rows written from the table by a helper still get a row-by-row cross-check against the table file before commit.
