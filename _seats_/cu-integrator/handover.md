---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T22:10:00Z
level: L2
version: 7.32.0
description: 'What the next [cu] Integrator needs, state at 22:10Z 29 Nov: #1668 (CU-936) closed unmerged; #1663 (CU-906) takes its one cut, then one re-OK round and its gate; #1674 (CU-935) re-merges after that gate.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 20:17Z and 21:16Z (#1668 one cut, then closed unmerged, D-122 (2)), 20:22Z (#1663 fold amended cut-only), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), D-135 (24) (a window lost to an interruption is booked again)'
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (29 Nov 22:10Z).** Stacked on 7.31.0 (#1673); land that first, or close it unmerged when this lands. Since 19:45Z, landed with tree MATCH: #1662, #1664 and #1669 here, and four reflection record and roster PRs. #1668 (CU-936) closed unmerged: its fold part 2 and its one cut each drew a NOT OK for main-asking rows that went free. #1670 closed unmerged, superseded by #1675.

**Policy line (one policy PR at a time).** #1663: its one cut tests and pushes, then boundary and ONE re-OK round at the cut head (held-out researcher, the policy owner, live verifier), each checking that the cut frees only a subset and that every main ask still asks; a NOT OK closes it. On three OKs: the OK read, its gate, then #1674's re-merge right after the gate line, its boundary, round and gate. Then CU-933, CU-910, #1521, CU-723, and the cu-verifier live closes in merge order.

**Records lanes queued.** #1675, #1671, #1672, #1673, one reflection record round, #1676; landers armed.

**Lessons.** (a) A host interruption ends every job a turn started; start the runner and landers detached, and after an interruption clear a stale window by hand with a clear line to all. (b) A window that ran out unseen is booked again; release it when the late DONE shows the run finished inside its window. (c) Take a ruled-off review window down at once, then book the next line.

**Desktop slot.** No desktop window touches Last War's 09:10-10:50Z slot.

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
