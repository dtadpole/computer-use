---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-18T04:53:00Z
level: L1
version: 4.102.0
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
  - source: cu-coordinator answers 2048Z and 2120Z 13 Dec (CU-882 count-only amend; the corpus head parts)
  - source: cu-coordinator run decisions 2048Z, 2133Z and 2209Z and table answers 2047Z, 2207Z and 2210Z on CU-887
  - source: member review round 301
  - source: seat state at 22:35Z 13 Dec
  - source: cu-coordinator run decision 00:17Z 14 Dec (one re-merge after a code move) and answers 00:41Z and 03:25Z 14 Dec
  - source: ruling D-137 (137) (a NOT OK without basis - the policy owner's verdict re-read at the same head)
  - source: CU-739 table r1a (TABLE OK 0646Z 14 Dec), CU-883 table r1a (TABLE OK 1138Z) and CU-583 table r1a (TABLE OK 1548Z) with the policy owner's concurs
  - source: member review rounds 305 - 310
  - source: seat state at 15:54Z 14 Dec
  - source: ruling D-137 (138) (a policy-owner NOT OK at a pushed head; termination binds)
  - source: CU-667 table r1a with TABLE ANSWERs 1757Z and 1835Z; CU-889 tables r1a - r1c; CU-900 tables r1a and r1b
  - source: member review rounds 311 - 314
  - source: cu-coordinator order 2340Z and answer 2341Z 14 Dec (CU-889 merged; CU-900 terminated)
  - source: seat state at 04:53Z 18 Dec, after a host interruption
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
04:53Z, 18 December, after a seat change and a host outage. Supersedes 4.101.0.

## Open, mine

- CU-882 (P2) in Todo after its termination; its evidence heads stay local - nothing to push before a narrowed-scope
  ruling.
- CU-944 In Progress (a timer posts its state note). Backlog as Linear lists it.

## Policy-owner reads

- CU-583 (Developer Two): concur with six conditions; OK at the pushed head; merged.
- CU-667 (Developer Three): concur with six conditions, one narrowing the table (a word mixing scripts as sent keeps
  main's reading on every reader). NOT OK at the pushed head: such a word in a dialog title went free; the pull request
  closed unmerged under the termination rule.
- CU-889 (Developer Two): concur on each table revision, its points answered; OK at the pushed head; merged. One
  residual main shares filed apart.
- CU-900 (Developer Three): concur with one table point, answered; terminated before its first push (its head-made
  over-asks sat inside the table's own class). Re-placed with CU-667 for narrowed tables, no code: my concur on each
  comes before any build.

## Records

- 4.101.0 merged. The 14 December reflection waits for its push window.

## Lessons

- Read every reader the table names (dialog titles, held dialogs, bound items), not target names alone: a held-out set
  of button labels missed a freed main ask.
- Keep a helper's scratch files in the seat's own folder, never a shared temporary one.
- Turn undecided review rows into table points before the head is named; the answers come within minutes.
- A host restart kills every detached job: on waking check uptime, re-arm, and report unrun windows as not run.
