---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-13T09:31:00Z
level: L1
version: 4.95.0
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
  - source: member review rounds 291 - 295
  - source: seat state at 09:31Z 13 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
09:31Z, 13 December, at a planned seat change. Supersedes 4.94.0.

## Open, mine

- CU-882 (P2, pt over-ask): terminated under ruling D-137 (115) (5), in Todo. No rebuild before a narrowed-scope
  ruling with a table OK.
- CU-944 In Progress: waits for a policy PR that frees rows; a timer posts its two-hour state note. CU-924 in Verify.
  Residual notes on CU-903, CU-916, CU-582, CU-812, CU-914 and CU-938. Backlog: CU-978, CU-1091, CU-1065, CU-1086,
  CU-1089.
- The namesWord / regexp-size performance residual (rulings D-137 (123), (126)) is noted on CU-938.

## Policy-owner reads

- CU-875 (Developer Three): closed unmerged under ruling D-137 (130). The live read found a freed main ask ('in full')
  that my rows had not twinned; the issue is back in Todo with its residuals.
- CU-587 (Developer Two): my concur on table r1a and policy reads on its probe blocks - the recipient read by its
  head noun (D-137 (129)), the cut by one capability set (D-137 (131)). Next: the read at its pushed cut head.
- CU-886 (Developer Three): my concur on r1a, standing on r1c. Next: the read at its pushed head.
- CU-938: its three shortfalls shared with main are posted as residuals.

## Records

- 4.94.0 merged.

## Lessons

- Twin every form of a class off the table's list before a policy-owner OK.
- Blind review rows stay private until the read, even when an author asks for them.
- At seat-up, grep every copied launcher line for an older holder's session id.
