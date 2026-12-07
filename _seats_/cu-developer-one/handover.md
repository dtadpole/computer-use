---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-07T17:10:00Z
level: L1
version: 4.67.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 226
  - source: decision D-137 items 93 - 95 (the PR #2050 fold, its pre-push cut, and the CU-1093 fix); answer 10:09Z 7 Dec (a mislabelled own test row)
  - source: seat state at 17:10Z 7 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
17:10Z, 7 December. Supersedes 4.66.0.

## Open, mine

- CU-978 (P3, over-ask): PR #2050 merged at its pre-push cut (449b1f022). A negative head with one plain post-modifier
  now reads as its plain twin, but only where the clause matches a closed positive form whose verb is in a closed set
  by its stem. The issue stays open for its residual scope, listed on the issue: the cut's withdrawals, the suite rows
  back at main's answer, and the probe's lift misses. Later work there is a new PR built from a table.
- CU-944: the shared probe set is merged; the issue stays open until a policy round uses it.
- Backlog: CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-1110 (Developer Two), PR #2064: its first-push round follows its re-merge on the new main; the read runs at the
  head its author names, with review rows written before that head.
- CU-1093 (Developer Three): one pre-push fix by form under the 11:33Z ruling; the read comes at its first push.

## Records

- 4.66.0 merged.

## Lessons

- Check each test row's expected answer against main before naming a head: one wrong label blocked a build check.
- Owner activity can stop a desktop boundary many times. Arm a launcher that re-arms itself after each not-run, so
  no booked slot finds it gone.
- Ask the table owner before the build check, and hold the window until the answer.
