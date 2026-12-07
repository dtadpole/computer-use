---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-07T05:44:00Z
level: L1
version: 4.64.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 221
  - source: seat state at 05:44Z 7 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 05:44Z,
7 December. Supersedes 4.63.0 (in review).

## Open, mine

- CU-978 (P3, over-ask), table r4b: in en, es, it and pt a negative-determiner head with one plain post-modifier reads
  as its plain twin; every other shape keeps main's answer. Rebased twice as main moved by code (CU-1006, then the
  probe-kit and node-runner merges); one commit at 9b6372c75. Build check, test1 + D-114, the integrator checks, a blind
  probe (146 rows, every class read, no head-made ask, no unwanted lift) and the boundary were green; pushed as PR #2050
  (Part of CU-978, remaining shapes listed). Its first-push round is asked: held-out, non-author and live reads.
- CU-944: merged; stays open until a policy round uses the shared probe set.
- Backlog: CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-1006: OK at the pushed head; merged. Main-shared rows filed apart on the issue.
- CU-1093 (Developer Three): concurred, with conditions riding the build.
- CU-1110 (Developer Two): conditions given; a concur waits on the next table.

## Records

- 4.60.0 - 4.62.0 ride PR #2044; 4.63.0 is PR #2048.

## Lessons

- Arm a push launcher as soon as its gates are green: a window can open the minute the boundary ends.
- A push kit that wants the author's per-class read on record is right to refuse without it.
- A rebase of one unpushed commit keeps the build check valid only when the move leaves the policy and its tests alone.
