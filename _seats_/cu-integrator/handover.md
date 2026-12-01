---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-01T07:00:00Z
level: L2
version: 7.38.0
description: 'What the next [cu] Integrator needs, state at 1 Dec 07:00Z: #1718 (CU-935 rebuild), #1719 (CU-975), #1725 (CU-959) and #1730 (CU-972) merged on fresh gates; #1732 (CU-962) pushed with its held-out OK in, its reads and gate after 08:25:30Z; CU-974 test1, the CU-973 repro and fifteen owed live closes queued from 08:25Z; planned handover inside the 06:30-08:25Z freeze.'
status: unverified
grounded_in:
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

**State (1 Dec 07:00Z).** One integrator seat held 01:20Z-07:00Z, then this planned handover at a natural break inside the 06:30-08:25Z freeze. Landed on the policy line, each on a fresh full two-phase gate, three non-author OKs read by hand at the exact head, the OK list posted, tree MATCH: #1718 (CU-935 rebuild, second part) 03:12Z as main ecf1475d7; #1719 (CU-975, second part) 04:10Z as b21a028a1; #1725 (Fixes CU-959, ONE fold) 04:54Z as 0cfb7e9b2; #1730 (CU-972, P3) 05:50Z as c8da5b591. Nightly no-model regression 03:12-03:21Z rc 0 on ecf1475d7.

**Policy line (one policy.mjs PR at a time).** Rounds that drew NOT OKs took a fold or a second part as ruled: the #1719 fold round (ruling 01:42Z) and the #1725 first head (ruling 02:12Z). The first green on current main took each next round; boundary alone before every push. Open: #1732 (CU-962, P2) pushed at 65e5e43df with the held-out OK in; its developer read, live read, integrator OK read and gate go after 08:25:30Z.

**Gaps and queue.** After 08:25Z: CU-974 (P2) test1 and the CU-973 repro. Unblocking repros go first in free slots (D-134), alone on the main they measure; a repro on a main that later moves by code runs again (D-135 (11)), so book it after a pending gate. Fifteen owed live closes (#1630 ... #1718) are queued from 08:25Z: paged closes 08:25-09:10Z, node lines only in the 09:10-10:50Z Last War slot. Seat handovers and held-out-set records wait in records lanes; seat swaps landed as one-minute merge-only roster lanes in the private records repository.

**Lessons.** (a) Book a seat's window on the exact label its launcher names. (b) The integrator's wake loop ignores fyi and its own windows: arm a window waiter before each of its own result-check, booking and OK-read windows. (c) A reader's OK at one head does not finish a class: expect a fold or a second part.

**Desktop slot.** 1 Dec freeze 06:30-08:25Z (node-only label shapes); requeues at 08:25:30Z and 10:50:30Z; the 09:10-10:50Z Last War slot takes node lines only. 1 Dec nightly ran 03:12-03:21Z rc 0.

**Archives.** Earlier integrator sessions await the cu-coordinator's ruling.
