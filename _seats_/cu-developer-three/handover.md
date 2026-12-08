---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-08T11:46:00Z
level: L1
version: 1.103.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-143 and the coordinator rulings and decisions of 7 - 8 Dec'
  - source: 'PRs #2080, #2094'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The universal-pronoun emptying-button fix (P2) is green but unpushed. Its build window, the verifier's premise repro,
  the build check with the mutants, test1 and the suites, the two-sided blind probe (163 rows, read per class: every
  in-class row free on main asks, nothing freed) and the corpus diff by five parts (lost 0, gained 0) all passed on the
  heads before two code merges on main. Each merge was taken clean (no hand-resolved hunk), so the probe carries; the
  last re-merge needs test1 and the corpus parts again, then the integrator check, boundary alone and a NEW PR that
  discloses the three keep rows set to main's answer by run and the out-of-class shapes.
- Records: 1.102.0 merged as #2080; this file is the next.

## Rules learned

- A launcher's DONE can release a window before a hand step planned for it; put such steps inside the launcher or run them first.
- Mark main's-answer cells in a rows file explicitly - an empty cell is skipped by the reader.
- Arm a review runner with the full 40-hex head; a short sha refuses.
- Helper agents die on long writing tasks; write probe and review rows with a small generator script instead.
