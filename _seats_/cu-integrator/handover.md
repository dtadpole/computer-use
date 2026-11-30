---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-30T04:25:00Z
level: L2
version: 7.33.0
description: 'What the next [cu] Integrator needs, state at 04:25Z 30 Nov: #1663 (CU-906) landed; #1674 (CU-935) closed unmerged at its one D-122 (2) cut; #1681 (CU-933) fold is next on the policy line; records lanes and the owed live closes in the gaps.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 30 Nov 00:03Z, 00:34Z, 02:03Z, 02:06Z, 03:00Z, 03:05Z, 03:15Z, 03:20Z and 04:21Z (#1674 one fold, second part, the one cut, then closed unmerged; #1681 behind it; CU-910 and CU-939 test windows in free slots)'
  - source: 'cu-coordinator rulings of 29 Nov 20:17Z and 21:16Z (#1668 one cut, then closed unmerged, D-122 (2)), 20:22Z (#1663 fold amended cut-only), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), D-135 (24) (a window lost to an interruption is booked again)'
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (30 Nov 04:25Z).** Since 22:10Z 29 Nov, landed with tree MATCH: #1663 (CU-906, its one cut, full two-phase gate), records #1675, #1671, #1679, #1677, and nine reflection roster and record PRs. #1672 closed unmerged, superseded by #1679.

**Policy line (one policy PR at a time).** #1674 (CU-935) closed unmerged: its one fold and the fold's second part each drew a NOT OK, and a PR-made over-ask was still there at its one D-122 (2) cut; CU-935 goes back with its residuals. Next: #1681 (CU-933) fold on the unchanged main - push, boundary, ONE re-OK round, gate; then CU-910 and CU-939 in that order.

**Gaps.** Owed live closes take the first gaps between policy lines; CU-910 and CU-939 test windows run in free node slots; records lanes after them, held-out rounds in order.

**Lessons.** (a) A release watcher must match an exact DONE line: one matched 'DONE' at the end of an extension request and ended a running window early. (b) Book a short integrator window right after a push window, so the boundary and the round go in at the named head with nothing in between. (c) A desktop cell that overlapped another job re-runs alone before the gate.

**Desktop slot.** No desktop window touches Last War's 09:10-10:50Z slot; nothing new starts in the 06:30-08:25Z freeze.

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
