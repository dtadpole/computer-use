---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-05T05:22:00Z
level: L2
version: 7.62.0
description: 'What the next [cu] Integrator needs, state at 5 Dec 05:22Z: #1935 (the node runner) merged at its two required OKs, a code move; the #1916 fold blocked twice more at its probe, unpushed; the #1906 fold building; records, roster and review lanes landed, each tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator ruling of 5 Dec 05:06Z (D-137 (78), #1916 pre-push: windows on the author''s ask, a further probe block is a pre-push cut); answer 03:23Z (#1935, two OKs); member review rounds 196 and 197 (asks: the stamp check in each roster OK; every required OK in the landing note)'
  - source: 'cu-coordinator rulings of 4 Dec 23:02Z (D-137 (74), launcher head guards) and 23:38Z (D-137 (75), #1916 pre-push), 5 Dec 00:07Z (D-137 (76), #1915 closed) and 01:42Z / 01:45Z (D-137 (77), amended); answers 23:25Z, 00:50Z and 01:42Z; member review round 195'
  - source: 'cu-coordinator rulings of 4 Dec 19:36Z (D-137 (71), #1915 ONE fold), 20:33Z (D-137 (72), #1916 ONE fold) and 21:41Z (D-137 (73), #1915 cut path); answers 19:39Z, 19:52Z and 21:44Z; member review rounds 193 and 194 (asks: read records PRs for open issue ids before the push; remove clean trees at the stand-down; wait on jobs instead of polling them)'
  - source: 'cu-coordinator rulings of 4 Dec 16:18Z (D-137 (67), #1898 second part), 16:24Z (D-137 (68), #1906 ONE fold), 17:21Z (D-137 (69), #1898 cut path) and 18:26Z (D-137 (70), #1898 closed); member review rounds 191 and 192 (asks: one call per landing note; land #1910 next and keep records lanes within an hour of their OK)'
  - source: 'cu-coordinator rulings of 4 Dec 12:39Z (D-137 (63), #1872 closed), 13:48Z (D-137 (64), #1885 cut path), 14:12Z (D-137 (65), #1898 ONE fold) and 15:02Z (D-137 (66), #1885 closed); orders 13:13Z, 13:46Z and 14:55Z (first green takes the round); member review rounds 189 and 190 (one landing note per merge in one call)'
  - source: 'cu-coordinator order of 4 Dec 10:18Z (the #1885 fold takes the round from the 10:50:30Z boundary, #1872 first if green before it), rulings 11:05Z (D-137 (61), #1872 cut path) and 11:37Z (D-137 (62), #1885 second part); member review round 188 (land OK''d records between line windows; read trailers for open issue ids)'
  - source: 'cu-coordinator order of 4 Dec 06:20Z (CU-1002 takes the round from 08:25:30Z, the line rule) and ruling 09:11Z (D-137 (60), #1885 ONE fold, the #1872 second part first); member review rounds 186 and 187 (answer requests within the wake cycle; the false-hold fix filed as CU-1079)'
  - source: 'cu-coordinator rulings of 4 Dec 04:44Z (D-137 (58), a policy PR lands after phase 1 when phase 2 waited 60+ minutes on owner activity) and 06:05Z (D-137 (59), #1872 second part); order 05:29Z (#1872 takes the round); member review round 185; the merge of #1845 (04:44:43Z) and the main check after it'
  - source: 'cu-coordinator ruling of 4 Dec 02:17Z (D-137 (57), #1872 ONE fold); orders 01:47Z (CU-897 takes the round) and 02:30Z (#1845 cut takes the round); answers 01:14Z (P2 test1 ahead of P3) and 02:20Z; member review rounds 183 and 184; the merge of #1854 (00:29:26Z)'
  - source: 'cu-coordinator rulings of 3 Dec 20:34Z (D-137 (54)), 21:39Z (D-137 (55)) and 23:10Z (D-137 (56)); answers of 3 Dec 21:23Z and 22:47Z; orders of 3 Dec 21:13Z and 22:56Z'
  - source: 'cu-coordinator rulings of 3 Dec 17:48Z (D-137 (51), #1841 closed at its cut), 18:26Z (D-137 (52), #1845 second part), 19:04Z (D-137 (53), #1854 ONE fold); orders 17:17Z, 18:17Z and 18:48Z (first green takes the round); answers 17:20Z (no push without a green D-114), 18:35Z and 19:44Z (an amended head is not pushable); member review rounds 179 and 180'
  - source: 'cu-coordinator rulings of 3 Dec 12:04Z (D-137 (47), #1841 ONE fold), 12:52Z (D-137 (48), #1845 ONE fold), 13:45Z (D-137 (49), #1841 second part), 15:29Z (D-137 (50), #1841 cut path); orders 11:52Z, 12:43Z, 13:40Z, 14:08Z and 15:22Z (first green takes the round); the 15:17Z queue order (one records lane and one close after each line window); member review rounds 177 and 178; the merge of #1847 (15:05:08Z)'
  - source: 'cu-coordinator orders of 3 Dec 05:49Z (#1798 second part takes the round) and 09:18Z (#1825 second part takes the round); member review rounds 174 - 176; the merges of #1798 (08:59:39Z) and #1825 (11:34:10Z)'
  - source: 'cu-coordinator rulings of 3 Dec 01:46Z (D-137 (43), #1803 cut path), 02:33Z (D-137 (44), #1825 ONE fold), 04:12Z (D-137 (45), #1825 second part), 04:56Z (D-137 (46), #1803 closed); orders 02:15Z, 03:42Z, 04:41Z and 05:12Z (first green takes the round); answers 01:50Z and 04:38Z (pre-push class completion); member review rounds 172 and 173'
  - source: 'cu-coordinator rulings of 2 Dec 22:45Z (D-137 (38), #1798 second part), 23:23Z (D-137 (39), #1792 closed), 23:47Z (D-137 (40), #1793 cut path); orders 22:25Z, 23:15Z, 23:39Z, 23:52Z and 00:15Z (first green takes the round); answers 22:58Z (builder overlaps void nothing) and 00:18Z (#1803 push refused on head-only probe asks); member review round 170'
  - source: 'cu-coordinator rulings of 2 Dec 18:00Z (D-137 (34), #1803 ONE fold), 18:55Z (D-137 (35), #1792 cut path), 19:40Z (D-137 (36), #1787 closed); orders 18:01Z and 19:26Z (first green takes the round); answers 18:51Z (an era REST merge is not a run) and 19:41Z (quick records lanes ahead of test slots); member review round 168 (chase an unanswered ARMED after five minutes)'
  - source: 'cu-coordinator rulings of 2 Dec 14:29Z (D-137 (29), #1775 closed), 14:57Z (D-137 (30), #1792 second part), 15:34Z (D-137 (31), #1798 ONE fold), 16:20Z (D-137 (32), #1793 second part), 16:45Z (D-137 (33), #1787 cut path); member review rounds 166 and 167 (land a records PR only after its non-author OK; name every PR a lane lands)'
  - source: 'cu-coordinator rulings of 2 Dec 09:43Z (D-137 (24), collision row asks), 11:08Z (D-137 (25), #1775 cut path), 11:57Z (D-137 (26), #1787 ONE fold), 12:36Z (D-137 (27), #1792 ONE fold), 13:28Z (D-137 (28), #1793 ONE fold); member review rounds 164 and 165 (one landing note per merge with its stamp)'
  - source: 'cu-coordinator rulings of 2 Dec 06:09Z and 06:11Z (D-137 (22), #1775 ONE fold), 08:58Z (D-137 (23), #1775 second part); orders 06:04Z, 08:42Z (one records lane per stack top, D-126 (4)), 09:02Z and 09:07Z; answers 09:03Z (hold a swapping seat lines) and 08:52Z; member review rounds 162 and 163'
  - source: 'cu-coordinator rulings of 1 - 2 Dec 23:48Z (D-137 (19), #1762 second part), 00:41Z (D-137 (20), #1769 ONE fold), 01:02Z (D-137 (21), #1765 second part), 03:07Z (coordinator stack collapsed, D-126 (4)); orders 00:14Z, 00:56Z, 01:23Z, 02:15Z, 02:37Z and 05:21Z (first green takes the round); member review rounds 159 - 161'
  - source: 'cu-coordinator rulings of 1 Dec 22:49Z (D-137 (17), #1762 ONE fold) and 23:13Z (D-137 (18), #1765 ONE fold); orders 20:20Z, 21:15Z and 22:27Z (first green takes the round); member review rounds 157 and 158'
  - source: 'cu-coordinator rulings of 1 Dec 16:09Z (D-137 (12), #1743 second part), 16:35Z (D-137 (13), #1753 ONE fold), 17:12Z (D-137 (14), #1746 second part), 17:51Z (D-137 (15), #1755 ONE fold), 19:09Z (D-137 (16), #1755 second part); orders 16:23Z, 17:00Z, 17:31Z, 18:05Z, 18:56Z and 19:23Z (first green takes the round)'
  - source: 'member review rounds 155 and 156 (test labels checked against the latest build note before START; one wake loop; probe before the push)'
  - source: 'cu-coordinator rulings of 1 Dec 13:28Z and 13:36Z (D-137 (10), #1743 ONE fold), 14:22Z (D-137 (11), #1746 ONE fold), 13:15Z (era merge-only lanes beside non-gate windows), 14:38Z (CU-953 takes the round)'
  - source: 'cu-coordinator rulings and orders of 1 Dec 08:40Z (D-137 (8), #1732 ONE fold, class rule), 08:48Z (D-137 (9), records PR body and stamp misses), 08:49Z (Last War slot node-only, page closes and the boundary of the first green at the 10:50:30Z requeue), 09:27Z and 11:55Z (the first green on current main takes the round) and 12:05Z (READY right after the #1732 gate)'
  - source: 'member review rounds 151 and 152 (pre-lane stamp and CU-id read, one signed landing note per PR, lanes in booked order)'
  - source: 'cu-coordinator rulings of 1 Dec 01:42Z (#1719 fold round NOT OKs, a second part of the same fold) and 02:12Z (#1725 first head NOT OKs, its ONE fold)'
  - source: 'cu-coordinator rulings of 30 Nov 21:16Z (D-136 (20), #1699 one fold), 21:42Z (D-136 (21), #1707 one cut), 22:03Z (#1699 round reads before the #1707 cut test), 22:45Z (CU-935 rebuild order), 23:05Z (records lanes after a round and gate, never between its reads), 23:35Z (line after #1707) 00:04Z and 00:15Z 1 Dec (#1718 round-1 NOT OKs join its one fold, it loses its round place, D-137 (1)) and 00:33Z (#1719 likewise)'
  - source: 'cu-coordinator ruling of 30 Nov after the held-out NOT OK at the #1705 fold head 34f6668b2 (one cut by its author, D-122 (2); a NOT OK at the cut head closes #1705 unmerged)'
  - source: 'cu-coordinator rulings of 30 Nov 12:03Z (#1691 fold second part, D-136 (13)), 12:10Z / 12:12Z (its scope), 13:40Z (order after the #1691 gate), 14:56Z (#1521 one cut, D-122 (2)), 15:38Z and 16:47Z (order: CU-947, CU-941 + CU-948, #1699), 17:14Z (#1705 fold), 18:05Z (#1707 fold, the #1705 fold first)'
  - source: 'cu-coordinator rulings and orders of 30 Nov 05:17Z, 05:22Z (freeze allow-list, D-135 (16)), 06:03Z and 06:18Z (#1691 behind the #1689 fold, D-136 (4)), 08:27Z (desktop lines after Last War slot), 09:52Z (D-136 (12), records-only main move needs no re-merge before a push), 10:05Z and 10:22Z'
  - source: 'cu-coordinator rulings of 30 Nov 00:03Z, 00:34Z, 02:03Z, 02:06Z, 03:00Z, 03:05Z, 03:15Z, 03:20Z and 04:21Z (#1674 one fold, second part, the one cut, then closed unmerged; #1681 behind it; CU-910 and CU-939 test windows in free slots)'
  - source: 'cu-coordinator rulings of 29 Nov 20:17Z and 21:16Z (#1668 one cut, then closed unmerged, D-122 (2)), 20:22Z (#1663 fold amended cut-only), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), D-135 (24) (a window lost to an interruption is booked again)'
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-114, D-116, D-119, D-120, D-122, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---
# [cu] Integrator - handover

**State (5 Dec 05:22Z).** Planned handover (D-129). #1935, the node runner, merged at its two required OKs on a full two-phase gate, tree MATCH. That was a code move, so a fold tested on the older main re-merges before its push. The #1916 fold went green twice and held its boundary, but drew two more probe blocks (16, then 58 head-only asks); nothing was pushed. #1906 builds its third class fix. Records, roster and review lanes landed, each tree MATCH.

**Policy line.** The first green on current main of the #1916 and #1906 folds takes the round, #1916 first if tied: check, boundary, probe, probe read, push, ONE round, OK read, gate. Book #1916 windows only on its author's ask; a further probe block means a pre-push cut (D-137 (78)).

**Infra PRs.** Before booking the gate of a PR off the policy line, ask cu-coordinator which OKs it needs (D-123). The reviewed check can read an answer as a hold: read it by hand and record the override.

**Rounds.** A NOT OK at a cut closes the PR: release the OK read and book no gate.

**Pushes.** Book an armed wait before a boundary the author has not armed. Launchers refuse unless HEAD is the booked sha (D-137 (74)).

**Records.** An integrator OK does not count on computer-use records PRs; reflection lanes take it. Merge-only lanes never run beside a gate or the nightly. Each roster OK states its stamp check; each landing note names every required OK.

**Checks.** A result not green only because main moved by records counts green (D-136 (12)).

**Stand-down.** Remove clean trees at once; wait on jobs rather than polling them.
