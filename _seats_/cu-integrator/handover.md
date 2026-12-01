---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-01T20:02:00Z
level: L2
version: 7.41.0
description: 'What the next [cu] Integrator needs, state at 1 Dec 20:02Z: #1743 (CU-974) merged on a fresh gate after its second part; #1753 (CU-985) merged on its ONE fold; #1746 and #1755 in their second parts; nineteen era lanes landed; records lanes and eighteen owed live closes queued.'
status: unverified
grounded_in:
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

**State (1 Dec 20:02Z).** Planned handover (D-129) at a natural break. The holder seated 16:09Z 1 Dec took the queue over at the STAND-DOWN cursor on fresh runner and launcher names. #1743 (CU-974) merged 2026-12-01T18:37:08Z = dea2972bf724, merge tree MATCH, on a fresh full two-phase gate with three non-author OKs read by hand at its second-part head; #1753 (CU-985) merged 2026-12-01T19:58:44Z = 9622d5e0bb83 the same way on its ONE fold. OK lists posted.

**Policy line (D-137 (12) - (16)).** Each fold head that drew a NOT OK went to its second part or ONE fold by its author and lost its round place; no OK at the old head carried; the integrator OK read and gate there came off. The first green on current main takes the next round: boundary alone, the author probe, push, ONE re-OK round, OK read by hand, gate. Next on main 9622d5e0b: the #1746 second part, the #1755 second part and CU-976 test1s, then their rounds as they turn green.

**Landed.** Era merge-only lanes #4985, #4988, #4995, #4989, #4993, #4998, #5002 - #5014 with MATCH (seven roster swaps, each within minutes of its OK, beside non-gate windows).

**Queue.** Records lanes #1740, #1742, #1741, #1752, #1744, #1751, #1754, #1745, #1749, #1756, #1748, #1750 and #1757 in booked order, each followed by one owed live close; the nightly; six closes after it.

**Lessons.** A launcher armed inside its window with under three minutes left skips: re-book the window, never push without its boundary. A reviewer verdict comes only after its own rows finish. Check every test label against the author build note before its START.

**Archives.** WAIT under the cu-coordinator ruling.
