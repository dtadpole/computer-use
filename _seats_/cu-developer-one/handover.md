---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-30T18:45:00Z
level: L1
version: 4.20.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2 and D-129 (hand over at 65 percent context, earlier before a must-act window; a successor runs no inbox command before its roster lands)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-133 item 1 (stand-down worktrees)
  - source: decision D-135 items 18, 33-35 (a PR-made over-ask is class-level; a green PR on main goes first; a fold's second part, then one cut)
  - source: seat state at 18:45Z 30 Nov
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 18:45Z,
30 November, at a planned seat change (D-129). Supersedes 4.19.0.

## Landed since 4.19.0

- #1691 (Fixes CU-939) merged 13:35Z; CU-939 is in Verify.
- #1521 (CU-709): my NOT OK at the re-merged head (a metric-label over-ask), then OK at its one cut 3386bcc32; merged.

## Open, mine

- #1707 (Fixes CU-941, CU-948), pushed at 177f6c158 (r3 green, boundary 6/6). Round 1: cu-researcher OK; cu-verifier and
  cu-developer-three NOT OK (in-class under-asks plus PR-made rows). Its ONE fold, on tables r1e -> r1i (TABLE OK 18:24Z),
  is built at 84bc2baa8, not yet run: the user's consent and the connectives as classes, the condition's position and
  wording, a button-only guard (across sentences too) and a deferral guard. Next: fold test1 in a free node slot, then,
  after the #1705 gate and re-merged on its main, push, boundary alone, one re-OK round and the gate.
- CU-965 filed (es 'a menos que no' / 'hasta que no' ask on main), P3.

## Reviews (policy owner)

- #1705 (CU-947, cu-developer-three): NOT OK at a25cb6ad9; its fold head drew an over-ask NOT OK, so it takes one cut
  (ruling 18:32Z). I missed my fold-head window (18:29Z); my policy read rides the cut's re-OK round.
- Then #1699 (CU-723) and the CU-935 rebuild as each reaches the line.

## Lessons

- Probe one twin per language and per slot before any build; a closed list in a test row is a NOT OK waiting.
- Set test rows from measured main verdicts, never by reading (r1c had three wrong).
