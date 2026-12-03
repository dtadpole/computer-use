---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-03T00:23:00Z
level: L2
version: 7.48.0
description: 'What the next [cu] Integrator needs, state at 3 Dec 00:30Z: no code merge since #1773; four more rounds ended without a gate (D-137 (38) - (40)); the next round goes to the first green on current main of the amended #1803 second part, the #1793 cut or the #1798 second part; 7.47.0 landed (#1812).'
status: unverified
grounded_in:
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

**State (3 Dec 00:30Z).** Planned handover (D-129) at a natural break. No code merge in this shift: main code stays 574a2ece7 (#1773); main moved by records only.

**Policy line (D-137 (38) - (40)).** Four rounds, none to a gate. The ONE fold of #1798 drew NOT OKs at c6d1828de: its second part (38). The #1792 cut drew a held-out NOT OK and closed unmerged (39). The #1793 second part showed a PR-made over-ask: its D-122 (2) cut path (40). The #1803 second part went green at 9d107244f, but its push launcher refused two head-only probe asks: a pre-push fix, no round. Next round: the first green on current main of the amended #1803 second part, the #1793 cut and the #1798 second part.

**On a NOT OK.** Remove the OK read at once, take the unstarted reads out of the queue into a hold file, ask the ruling, then restore them in its order.

**Wake loop.** ARMED lines often come as fyi, which the wake loop skips: read fyi before releasing an armed wait.

**Era lanes.** Merge-only lanes run beside any window that is not a boundary, gate or test1; the batch checks the label key only. Helpers: a roster OK-and-land script and a records-lane booking script.

**Verifier swap.** At a cu-verifier swap the owed closes wait in a hold file until the new holder's ARMED, then go back one after each records lane.

**Records.** 7.47.0 landed (#1812). Seven computer-use records lanes are queued, each followed by an owed close; the 3 Dec nightly is queued.

**Archives.** WAIT under the cu-coordinator ruling.
