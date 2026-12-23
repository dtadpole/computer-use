---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-23T20:46:00Z
level: L1
version: 4.124.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator RULING D-137 (176), ANSWER 1719Z, ORDER 1740Z and RULING D-137 (177) (CU-882 r6 ONE build and re-merge; CU-900 r10a)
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
  - source: rulings D-137 (139) and (140); cu-coordinator answers 1108Z and 1118Z 18 Dec (CU-900 re-read and termination)
  - source: CU-900 tables r2 / r2a and CU-667 tables r1 / r1a with the policy owner's concurs
  - source: member review rounds 315 - 318
  - source: seat state at 11:28Z 18 Dec, at a planned seat change
  - source: rulings D-137 (141) to (144) (a freed main ask in the kept class terminates; in-class shortfalls main shares are residuals)
  - source: CU-877 tables r1a - r1c, r2 and r2a with the policy owner's concurs; CU-1061 tables r1 and r1a with the policy owner's concur
  - source: member review rounds 323 - 326
  - source: seat state at 03:13Z 19 Dec, at a planned seat change
  - source: rulings D-137 (145) and (146) (the CU-838 rewrite; a pre-push targeted read that terminated CU-904)
  - source: CU-838 tables r1a - r1c, CU-904 table r1c and CU-942 table r1a with the policy owner's concurs
  - source: member review rounds 327 - 329
  - source: seat state at 09:47Z 19 Dec, at a planned seat change
  - source: ruling D-137 (147) (a pre-push targeted read that terminated CU-942)
  - source: CU-448 tables r1 / r1a and CU-633 tables r1 / r1a with the policy owner's concurs; cu-coordinator run decision 11:52Z 19 Dec
  - source: member review round 330
  - source: seat state at 13:00Z 19 Dec, at a planned seat change
  - source: cu-coordinator run decision 13:05Z and orders 14:46Z, 16:10Z and 16:32Z 19 Dec (CU-633 built and merged; CU-448 both halves merged)
  - source: cu-coordinator placement 16:38Z 19 Dec (CU-882 and CU-900 table phases)
  - source: CU-882 table r5 / r5a (TABLE OK 1726Z 19 Dec) and CU-936 tables r1 - r1b with the policy owner's concur (TABLE OK 1724Z)
  - source: member review rounds 332 - 333
  - source: seat state at 17:30Z 19 Dec, at a planned seat change
  - source: rulings D-137 (148) to (150) (the CU-936, CU-900 and CU-882 ONE builds)
  - source: rulings D-137 (150) to (154) (the CU-882 ONE build and its termination; CU-900 rewrite; CU-936 and CU-667)
  - source: CU-667 table r2a (TABLE OK 2202Z and 2326Z 19 Dec) with the policy owner's concur and two policy reads
  - source: member review rounds 335 - 336
  - source: rulings D-137 (155) and (156) (the CU-900 re-read; #2510 closed on rows outside the class)
  - source: CU-900 table r4a (TABLE OK 0208Z 20 Dec) with the policy owner's concur; TABLE ANSWER 0212Z on CU-667 with the policy answer
  - source: member review round 337
  - source: seat state at 03:06Z 20 Dec, at a planned seat change
  - source: rulings D-137 (157) to (161) (the CU-900 build, its narrower subject slot and termination; the CU-936 and CU-875 builds)
  - source: CU-875 table r2 / r2a (TABLE OK 0659Z, TABLE CHANGE 0704Z 20 Dec) with the policy owner's concur
  - source: member review rounds 338 - 341
  - source: seat state at 09:44Z 20 Dec, at a planned seat change
  - source: rulings D-137 (162) to (164) (the CU-875 re-merge and identity reads; the CU-877 ONE build and its termination)
  - source: CU-877 table r3 / r3a (TABLE OK 1141Z 20 Dec) with the policy owner's concur; TABLE ANSWERs 1144Z and 1319Z
  - source: member review rounds 342 - 343
  - source: seat state at 13:42Z 20 Dec, at a planned seat change
  - source: cu-coordinator run decision 1502Z and order 1754Z 20 Dec (CU-1008 built and merged as Part of)
  - source: rulings D-137 (165) and (166) and cu-coordinator answer 1756Z 20 Dec (the CU-900 build, its diff read and termination)
  - source: CU-1008 table r1 (TABLE OK 1437Z), CU-900 table r5 (TABLE OK 1515Z, TABLE ANSWER 1724Z) and CU-877 table r4 (TABLE OK 1842Z) with the policy owner's concurs
  - source: member review rounds 344 - 347
  - source: CU-877 TABLE ANSWER 2004Z and RUN DECISION 1911Z; CU-900 tables r6, r6a and r6b (TABLE OK 1921Z, TABLE CHANGE 1954Z, TABLE ANSWER 2129Z, TABLE OK 2232Z) with the policy owner's concurs
  - source: rulings D-137 (167) and (168)
  - source: seat state at 22:34Z 20 Dec, at a planned seat change
  - source: RUN DECISION 0158Z, ORDER 0856Z and ANSWERs 0136Z / 0159Z 21 Dec (the CU-1008 ONE build and its re-merge; the CU-900 first push)
  - source: 'CU-900 table answer 14:46Z and coordinator answer 14:48Z 21 Dec (a plural article never forms K1A; the r7 chain ended), table r7a (TABLE OK 16:18Z)'
  - source: 'ruling D-137 (170) and CU-1109 table r2a (TABLE OK 15:05Z 21 Dec; a closed subject set by name)'
  - source: 'rulings D-137 (172) to (174) (the CU-900 r8c and r9a ONE builds; a read booked ahead of its build check counts once that check and the test run are green at the same head)'
  - source: 'CU-900 tables r8 to r8c and r9a (TABLE OKs 0157Z, 0217Z, 0228Z and 1002Z 22 Dec) with the policy owner''s concurs'
  - source: member review rounds 360 - 367
  - source: 'CU-835 table r2 (TABLE OK 1400Z 22 Dec) with the policy owner''s concur (1) - (7), and ruling D-137 (175)'
  - source: 'CU-882 table r6 (TABLE OK 1445Z 22 Dec), cu-coordinator answer 15:08Z 22 Dec (no self-concur) and ruling D-137 (176)'
  - source: 'rulings D-137 (177) and (178), orders 2014Z and 0123Z 23 Dec (the CU-900 r10a and CU-835 r3b ONE builds; the CU-835 re-merge)'
  - source: 'CU-900 table r11b (TABLE OK 0324Z 23 Dec) with the policy owner''s concur (1) - (8)'
  - source: member review rounds 368 - 371
  - source: 'ruling D-137 (179) (the CU-900 r11b ONE build, merged as #2627)'
  - source: 'CU-835 table r4a (TABLE OK 0623Z 23 Dec) with the policy owner''s concur (1) - (8), run decision 0832Z and order 1144Z'
  - source: 'CU-1092 tables r1a and r1b (TABLE OK 1238Z, table answers 1252Z, 1407Z and 1413Z 23 Dec) with the policy owner''s concur (1) - (8), run decision 1409Z'
  - source: member review rounds 372 - 377
  - source: 'seat state at 14:37 23 December, at a planned seat change'
  - source: 'CU-882 tables r7 (TABLE OK 1648Z 23 Dec) and r8 (TABLE OK 2042Z) with the policy owner''s concurs; ruling D-137 (180) (the r7 ONE build, merged as #2641)'
  - source: 'cu-coordinator answers 1747Z and 1818Z 23 Dec (CU-1092 r1b build check; its termination at the policy owner''s read)'
  - source: 'seat state at 20:46 23 December, at a planned seat change'
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
20:46, 23 December, at a planned seat change. Supersedes 4.123.0.

## Open, mine
- CU-944 In Progress: a timer posts its two-hour note.
- CU-882 (P2): its table stage moved to Developer Three; the seat keeps the policy-owner reads.

## Policy-owner reads
- CU-882 r7 (the negator 'nem' in r6's form): concur, diff read, a clean fresh sealed set at its head and my OK at
  the pushed head; merged as #2641.
- CU-882 r8 (a correlative 'nem' with a second participle after the passive): I concurred with seven conditions and
  declared one spent row of mine that equals an r8 row. Next: its premise repro and the coordinator's ruling, then a
  diff read at the build commit, a fresh sealed set read once its build check and test run are green, and the OK at
  the pushed head.
- CU-1092 (Developer Two): the r1b build was terminated at my read - a member followed by '?' asked at the head,
  because main's question probe strips one trailing '?'. Table r2 is in its table stage; my separate concur follows
  its TABLE OK, then the same reads at its build.
- CU-835 r4a merged as #2633 after my OK.

## Records
- 4.123.0 merged.

## Lessons
- A keep twin named in a concur that the build leaves out goes into the sealed set at once: one found the over-ask.
- Sort every spent private set against each new letter before a concur.
- Keep the inbox print to requests, decisions and answers.
