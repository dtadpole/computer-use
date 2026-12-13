---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-13T20:25:00Z
level: L1
version: 4.98.0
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
  - source: ruling D-137 (116) (the CU-918 fold by closed form)
  - source: CU-914 table r2 (TABLE OK 1944Z) and TABLE READ 2137Z
  - source: CU-855 TABLE READ 2026Z, TABLE ANSWER 2041Z and TABLE READ 2334Z
  - source: CU-922 table r1 (TABLE OK 2225Z, TABLE READ 2255Z)
  - source: member review rounds 276 - 277
  - source: ruling D-137 (115) and CU-882 table r3a (TABLE CHANGE 11:37Z 11 Dec)
  - source: CU-918 tables r1 and r1a (policy-owner concur 11:53Z and 12:00Z 11 Dec)
  - source: cu-coordinator answers 14:03Z, 15:07Z and 15:09Z 11 Dec (CU-882's test-only commit and its termination)
  - source: CU-918 table r1c (TABLE CHANGE 13:07Z 11 Dec) and CU-855 tables r1 / r1a (TABLE CHANGE 15:37Z 11 Dec)
  - source: member review rounds 271 - 275
  - source: rulings D-137 (118) to (121) (the CU-855 fold, second part and cut; the CU-938 pre-push fix)
  - source: CU-855 table reads 2345Z - 0227Z, CU-938 table r1a and TABLE READs 0934Z / 1317Z, CU-740 r1a and TABLE OK 0555Z, CU-862 TABLE OK 1216Z, CU-767 TABLE READ 1149Z
  - source: member review rounds 276 - 285
  - source: rulings D-137 (122) to (126) (the CU-938 fold, second part, cut and its rewrite; the performance residual)
  - source: CU-875 tables r1, r1a and r1b (TABLE CHANGEs 1338Z and 1340Z 12 Dec); CU-938 TABLE READs 1752Z, 1756Z, 1931Z and 2010Z
  - source: member review rounds 286 - 290
  - source: rulings D-137 (127) to (131) (the CU-875 pre-push fix, cut and close; the CU-587 fix and cut by one capability set)
  - source: CU-587 table r1a with TABLE OKs 0153Z / 0201Z / 0914Z and TABLE READs 0445Z / 0448Z / 0853Z; CU-886 tables r1a - r1c (TABLE OK 0702Z)
  - source: member review rounds 291 - 296
  - source: rulings D-137 (132) (the CU-587 cut closed on a PR-made bare-arm over-ask) and D-137 (133) (the CU-901 probe engagement block, a fresh sealed set)
  - source: CU-887 tables r1a - r1d and CU-901 table r1 with conditions (e) and (f) (TABLE ANSWER 14:25Z 13 Dec)
  - source: rulings D-137 (134) to (136) (the CU-887 fold by role; the CU-587 and CU-882 narrowed builds)
  - source: CU-882 table r4a (TABLE OK 1947Z 13 Dec), CU-587 n1a (TABLE OK 1922Z) and TABLE ANSWER 1913Z on CU-887
  - source: member review rounds 299 - 300
  - source: seat state at 20:25Z 13 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
20:25Z, 13 December, at a planned seat change. Supersedes 4.97.0.

## Open, mine

- CU-901 done: #2349 merged as 6cc066062 with three first-push OKs; closed live.
- CU-882 (P2, pt over-ask) back In Progress on a narrowed table r4a: 'nao' frees only as the clause negator right
  before its own clause's covered verb group, never before an adjective or participle inside a noun phrase; 'nem'
  and the modals stay out (table OK, narrowed-scope ruling). Its ONE build is committed on branch 4e4f/cu-882
  (port of the earlier mechanism, admission by position and by reference). Next: build check, test1 + D-114, the
  integrator check, a fresh blind probe, cells, boundary, a new pull request; a probe block ends it, no fix.
- CU-944 In Progress (a timer posts its state note). Backlog as Linear lists it.

## Policy-owner reads

- CU-887 (Developer Three): the first-push OK at 1e82bd511 does not carry - the live read found Dutch 'gaan' over-asks,
  so one fold by role (form concurred, one table question); the read at the fold head comes from fresh rows.
- CU-587 (Developer Two): concur on the narrowed n1a with conditions (1) - (7), accepted; one build; the read at
  its new pull request from blind rows.

## Records

- 4.97.0 merged.

## Lessons

- Rows for a rule must test the rule's role in every position it names, not the table's examples.
- A restrictive form ('ne ... que', 'no ... más que') is no negator: check a row's label against its plain twin.
