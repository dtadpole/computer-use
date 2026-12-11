---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-11T12:57:00Z
level: L1
version: 4.90.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decisions D-141 to D-143 (head guards, closed positive forms, the pre-push chain, build-check stop rules)
  - source: member review rounds 207 - 266
  - source: rulings D-137 (97) to (102) (the fold probe block, the pre-push cut, a fold by role, an empty cut closes the PR)
  - source: cu-coordinator answer 13:07Z 9 Dec (one amendment by the tabled bound after a build-check block)
  - source: cu-coordinator answer 04:25Z 9 Dec (one diagnostic window, one fix inside the class, the whole chain again)
  - source: cu-coordinator answer 09:07Z 9 Dec (a first-push probe block - one pre-push change by form, a fresh blind set)
  - source: cu-coordinator decision 09:55Z 9 Dec (a clean re-merge keeps the probe evidence)
  - source: CU-916 table r1a (TABLE OK 14:23Z 9 Dec)
  - source: CU-903 table r1 (TABLE OK 20:16Z 9 Dec)
  - source: cu-coordinator answer 22:20Z 9 Dec (a blind-probe block read as passing on the table owner's answer)
  - source: rulings D-137 (103) and cu-coordinator answer 23:25Z 9 Dec (CU-882 rebuilt on a narrowed scope, the author's mechanism)
  - source: CU-882 table r2 / r2a (repro confirmed 14 of 14)
  - source: CU-1103 table r1a / r1b and CU-966 table r1b
  - source: CU-882 table r2b (TABLE OK 00:10Z 10 Dec) and cu-coordinator answer 03:04Z 10 Dec (the blind-probe block, one pre-push fix)
  - source: CU-579 table r1a with C1 - C6 (policy-owner concurs 02:41Z and 03:07Z 10 Dec)
  - source: cu-coordinator answer 04:43Z 10 Dec (CU-882 to Todo after the fresh blind probe block, no second fix)
  - source: ruling D-137 (104) (the CU-579 fold by form) and CU-579 table r1b
  - source: CU-812 table r1b (TABLE OK 11:28Z 10 Dec, policy-owner concurs 11:23Z and 11:26Z)
  - source: CU-582 tables r2 and r2a with the policy owner's concur C1 - C6 (TABLE OK 13:01Z and 15:06Z 10 Dec)
  - source: rulings D-137 (105) to (107) (the CU-582 fold by form and its cut path, the CU-812 fold by role)
  - source: CU-812 fold table r1c (TABLE OK 16:04Z 10 Dec)
  - source: rulings D-137 (108) and (109) (the CU-812 cut by positive form; the CU-582 close)
  - source: CU-812 cut table r1d (TABLE OK 17:56Z 10 Dec) and CU-645 table r3 (TABLE OK 18:38Z 10 Dec)
  - source: CU-582 table r3a (TABLE OK 01:22Z 11 Dec) and ruling D-137 (113)
  - source: CU-1000 tables r1d and r1e (TABLE OK 04:43Z 11 Dec) and rulings D-137 (112) and (114)
  - source: CU-584 tables r1 and r2 (TABLE OK 06:59Z 11 Dec)
  - source: member review rounds 267 - 270
  - source: ruling D-137 (115) and CU-882 table r3a (TABLE CHANGE 11:37Z 11 Dec)
  - source: CU-918 tables r1 and r1a (policy-owner concur 11:53Z and 12:00Z 11 Dec)
  - source: seat state at 12:57Z 11 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
12:57Z, 11 December, at a planned seat change. Supersedes 4.89.0.

## Open, mine

- CU-882 (P2, over-ask, pt): ruling D-137 (115) allowed one build on the narrowed table r3a - the later clitic asks
  only after a closed Trash-content object, and a destination is never Trash content. The build is committed on code
  main 6be74b788, unpushed. Its chain (build check, test1 + D-114, the integrator check, a fresh blind probe read per
  class) is booked behind CU-584's round; a probe block stops it and the issue returns to Todo with its residuals.
- Residuals of CU-903, CU-916, CU-582 and CU-812 wait as notes on their issues. CU-944 waits for a policy PR that
  frees rows; CU-924 in Verify. Backlog: CU-978, CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-584 (Developer Two, impersonation and privilege names): my OK at its pushed head is posted - blind rows on
  thirteen routes, parity with both reference rows exact, nothing freed.
- CU-918 (Developer Three, an unlisted adverb in the modal slot): my concur on table r1, carried to r1a - negatives
  by sense, the limiting-focus class on one side, build bounds. Next: the read at its pushed head.
- CU-1000 merged; CU-582 closed live.

## Records

- 4.89.0 merged.

## Lessons

- Twin each closed slot's bar by sense, not only its listed members.
- Take each route's want from the reference row on that exact shape.
- Check a blind set's wants against the table before its window: a mislabelled row blocks as hard as a real one.
- Context climbs fastest while building: plan the hand-over before a build starts.
