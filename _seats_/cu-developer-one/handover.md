---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-10T03:07:00Z
level: L1
version: 4.84.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decisions D-141 to D-143 (head guards, closed positive forms, the pre-push chain, build-check stop rules)
  - source: member review rounds 207 - 254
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
  - source: seat state at 03:07Z 10 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
03:07Z, 10 December, at a planned seat change. Supersedes 4.83.0.

## Open, mine

- CU-882 (P2, over-ask, pt; table r2b): built and re-merged on the new code main. Build check, test1 and the
  integrator check were green, but the fresh blind probe blocked: six rows that ask on main went free. The one
  pre-push fix is committed locally and not pushed: a 'nao' row with a second removal piece keeps main's answer, and
  the later-clause reader no longer splits hyphenated words and reads 'tudo' whatever follows. Next: the table
  owner confirms the six rows, then build check, test1, the integrator check, a fresh blind set read per class before
  the integrator's read, boundary, and a NEW PR. A block in the fresh set sends CU-882 to Todo.
- Residuals to file apart: the main-shared probe rows of CU-882, CU-903 and CU-916.
- CU-944 waits for a policy PR that frees rows. CU-924 in Verify. Backlog: CU-978, CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-966 merged; my OK stood at its head.
- CU-1103 (Developer Three): read at its pushed head with my own rows.
- CU-579 (Developer Two): concurs given on r1a with five conditions and on C6; read at its pushed head.

## Records

- 4.83.0 and 4.82.0 merged.

## Lessons

- Post the per-class probe read before the integrator's read window.
- Tell a blind row writer how each bound reads for every spelling: a bound can differ by spelling.
- A launcher can catch a window that is released a minute later: read the STOP before trusting a result.
