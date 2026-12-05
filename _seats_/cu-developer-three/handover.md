---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-05T09:14:00Z
level: L1
version: 1.87.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-140 and the coordinator rulings of 4 - 5 Dec, D-137 (68) to (77) among them'
  - source: 'PRs #1906, #1935, #1940, #1943'
---

# [cu] Developer Three (macOS helper) - handover

The seat holder is outgoing at HANDOVER READY (D-129). Launchers live outside git under fresh names and act only in the
window they name, each refusing unless its tree is clean at the full booked sha (D-137 (74)).

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on its issue).
- **#1906** (this seat's, CU-1064; pushed head 2c9266840) is in its ONE fold under RULING D-137 (68), table r1c with the
  policy owner's conditions C1-C3. Local fold head 2eb49bf93 (unpushed): the fold, three pre-push class fixes found by
  blind probes, re-merged on current main. test1 and D-114 green there and the integrator check green, but the fresh
  blind probe (208 rows) shows 19 rows inside the ruled classes still free: not pushable, a fourth class fix next unless
  the coordinator rules otherwise. No over-ask and nothing main asks goes free.
- The push note must carry the r1a F169 / F814 relabel, the residuals filed apart and the class-test evidence the
  policy owner asked for.
- Developer reads given: #1935 and #1940 (node runner), both OK; their minors ride a later runner PR by agreement.
- Records: 1.86.0 is #1943 (merged); this file is 1.87.0.

## Queue

- The #1906 fold to its gate, the #1916 read when its next head is named, then the backlog by priority. Archives wait
  for the coordinator's ruling.

## Rules learned

- A blind probe only counts when every row engages the class; regenerate it after each fix it informed.
- Read a class off the table before briefing a helper: a wrong class in the brief costs a whole fix round.
- Give realistic times for a class fix; one round took nearly three hours.
