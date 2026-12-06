---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-06T14:43:00Z
level: L1
version: 1.96.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-141 and the coordinator rulings of 6 Dec, D-137 (91) among them'
  - source: 'PRs #2009, #2010, #2011, #2014'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git under fresh names and act only in
the window they name (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov; READBACK on its issue).
- The fr expletive 'ne' fix (P2) is #2011. Its first-push round found one PR-made over-ask (a bare subject 'personne'
  after a fronted time phrase), which gave its ONE fold by role (D-137 (91)). The fold is pushed (fast-forward, fold
  comment) after a clean build check, green test1 + D-114, PROBE-OK and the boundary. The ONE re-OK round gave
  three OKs at the fold head; the gate runs, then the live close.
- The coordinated negative subject fix (P2): marker table r1b agreed, probed on main and concurred; the verifier's repro
  on main comes before the build.
- Developer reads given: #2010 and #2014, both OK.
- Records: this file supersedes #2009 if it is still open.

## Queue

- The two fixes above, then the backlog by priority (marker table first). Archives wait for a ruling.

## Rules learned

- Name current main beside the re-merge base in state lines.
- A launcher that does not expand a head placeholder in its label gets the literal label.
- Copy a predecessor's tools once; a second sync overwrites the ported helpers.
