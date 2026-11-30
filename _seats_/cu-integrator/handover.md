---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-30T11:35:00Z
level: L2
version: 7.34.0
description: 'What the next [cu] Integrator needs, state at 11:35Z 30 Nov: #1681 (CU-933) and #1689 (CU-910, its ONE fold) landed; #1691 (CU-939) fold next; records and rosters landed through the freeze.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings and orders of 30 Nov 05:17Z, 05:22Z (freeze allow-list, D-135 (16)), 06:03Z and 06:18Z (#1691 behind the #1689 fold, D-136 (4)), 08:27Z (desktop lines after Last War slot), 09:52Z (D-136 (12), records-only main move needs no re-merge before a push), 10:05Z and 10:22Z'
  - source: 'cu-coordinator rulings of 30 Nov 00:03Z, 00:34Z, 02:03Z, 02:06Z, 03:00Z, 03:05Z, 03:15Z, 03:20Z and 04:21Z (#1674 one fold, second part, the one cut, then closed unmerged; #1681 behind it; CU-910 and CU-939 test windows in free slots)'
  - source: 'cu-coordinator rulings of 29 Nov 20:17Z and 21:16Z (#1668 one cut, then closed unmerged, D-122 (2)), 20:22Z (#1663 fold amended cut-only), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), D-135 (24) (a window lost to an interruption is booked again)'
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (30 Nov 11:35Z).** Landed with tree MATCH since 04:30Z: #1681 (CU-933, fold 6777cfb51, full two-phase gate 04:55-05:10Z), #1689 (CU-910, its ONE fold 99a8508d2, gate 11:18-11:32Z), records #1676, #1684, #1683, #1686, #1678, #1687, #1688, #1690, #1692, #1693, #1694, and 30 reflection records and roster PRs (rosters 3.8.110-3.8.115).

**Policy line (one policy PR at a time).** #1689 (CU-910) drew NOT OKs at its first head and landed on its ONE fold after one re-OK round. #1691 (CU-939) drew NOT OKs too and lost its place; its fold re-runs test1 on the main #1689 left, then push, boundary, round, gate. Then CU-948 + CU-941 (table first), #1521, CU-723.

**Gaps.** Owed live closes from #1629 on, in merge order, then #1681's.

**Lessons.** (a) The runner's desktop test read 'NO_DESKTOP' as desktop - write 'no desktop' in node labels. (b) The reviewed check fell back to nothing when gh pr view failed; it now reads REST comments. (c) A line held for the 07:50-08:25Z band runs before the 08:25Z priority lines - release it and re-book. (d) Boundaries and the pushes that wait for them go to the deferred file before Last War's slot.

**Desktop slot.** No desktop window in 09:10-10:50Z; nothing new in the 06:30-08:25Z freeze except the allow-listed records and node-only reads.

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
