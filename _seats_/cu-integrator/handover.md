---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-01T12:42:00Z
level: L2
version: 7.39.0
description: 'What the next [cu] Integrator needs, state at 1 Dec 12:42Z: #1737 and #1732 merged; the queue at the seat change; the lessons of the day.'
status: unverified
grounded_in:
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

**State (1 Dec 12:42Z).** The holder seated 07:15Z hands over at its READY right after the #1732 gate (planned, D-129).

**Merged on fresh full two-phase gates, three non-author OKs read by hand, OK lists posted, tree MATCH.** #1737 (Fixes CU-973) 11:27:52Z = 5b82acec0948; #1732 (Fixes CU-962, its ONE fold, D-137 (8)) 12:23:19Z = bcc3386d2d6e. Main is bcc3386d2.

**Records landed with MATCH.** computer-use #1713, #1723, #1726 - #1728, #1731, #1733 - #1736; six records-repository lanes and five roster swaps.

**Queue at hand-off.** CU-974 test1 + D-114 and its check; records lanes for #1738, #1739, #1740, #1742 and one records-repository lane; CU-951 test1 + D-114 and its check; then nineteen owed live closes (#1630 first). The first green on current main takes the next round; the others re-merge on the main it leaves.

**Rules learned.**
- Read stamps and open issue ids in title and body before every records lane; flag a miss to cu-coordinator before the lane (D-137 (9)).
- One signed landing note per PR, citing every standing OK and the pre-lane read; lanes in booked order.
- A records lane right after a code move on main first runs the node-only main baseline: size it 20 minutes or expect a re-run.
- In the 09:10-10:50Z slot a green result's boundary, push and round lines wait for the 10:50:30Z requeue together; a node push never runs before its desktop boundary.
- When GraphQL refuses, landers and the gate read and comment by REST.
- The 2 Dec freeze allow-list and requeues must be armed before 06:30Z.
