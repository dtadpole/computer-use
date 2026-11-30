---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-30T18:10:00Z
level: L2
version: 7.35.0
description: 'What the next [cu] Integrator needs, state at 18:10Z 30 Nov: #1691 (CU-939, fold with a second part) and #1521 (CU-709, one cut) landed; the #1705 (CU-947) fold goes next, then the #1707 (CU-941 + CU-948) fold; records and eight roster changes landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 30 Nov 12:03Z (#1691 fold second part, D-136 (13)), 12:10Z / 12:12Z (its scope), 13:40Z (order after the #1691 gate), 14:56Z (#1521 one cut, D-122 (2)), 15:38Z and 16:47Z (order: CU-947, CU-941 + CU-948, #1699), 17:14Z (#1705 fold), 18:05Z (#1707 fold, the #1705 fold first)'
  - source: 'cu-coordinator rulings and orders of 30 Nov 05:17Z, 05:22Z (freeze allow-list, D-135 (16)), 06:03Z and 06:18Z (#1691 behind the #1689 fold, D-136 (4)), 08:27Z (desktop lines after Last War slot), 09:52Z (D-136 (12), records-only main move needs no re-merge before a push), 10:05Z and 10:22Z'
  - source: 'cu-coordinator rulings of 30 Nov 00:03Z, 00:34Z, 02:03Z, 02:06Z, 03:00Z, 03:05Z, 03:15Z, 03:20Z and 04:21Z (#1674 one fold, second part, the one cut, then closed unmerged; #1681 behind it; CU-910 and CU-939 test windows in free slots)'
  - source: 'cu-coordinator rulings of 29 Nov 20:17Z and 21:16Z (#1668 one cut, then closed unmerged, D-122 (2)), 20:22Z (#1663 fold amended cut-only), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), D-135 (24) (a window lost to an interruption is booked again)'
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (30 Nov 18:10Z).** Landed with tree MATCH since 11:50Z: #1691 (CU-939, its ONE fold with a second part, gate 13:28-13:36Z), #1521 (CU-709, its one cut 3386bcc32, gate 16:25-16:45Z), records #1695 to #1702, and era roster PRs 3.8.116-3.8.124 plus records rounds 140-141; #1703, #1704 and rounds 142-143 are in lanes.

**Policy line (one policy PR at a time).** #1705 (CU-947) and #1707 (CU-941 + CU-948) each drew an in-class NOT OK at their first head. The #1705 fold goes first: test1 on current main, boundary, push, one re-OK round, gate. The #1707 fold tests in a free slot and re-merges on the main #1705 leaves. Then #1699 (CU-723) re-merges.

**Gaps.** Thirteen owed live closes (#1629 to #1691) in merge order, on the new verifier's launchers.

**Lessons.** (a) Arm a window waiter for every window of your own, booking windows too; one ran out unused. (b) A records OK from the integrator does not land a computer-use records PR; ask another seat. (c) The landing check needs a '[cu] <Seat> (...), session-...' signature line. (d) A builder that pushes only on a green boundary needs the boundary booked before the push. (e) Stale policy-pair entries refuse a gate; check the pair file after each policy merge. (f) Post landing notes by REST; GraphQL runs out.

**Desktop slot.** No desktop window in 09:10-10:50Z; nothing new in the 06:30-08:25Z freeze except the allow-listed records and node-only reads (ask cu-coordinator for the allow-list regex).

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
