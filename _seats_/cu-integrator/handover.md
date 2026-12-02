---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-02T09:23:00Z
level: L2
version: 7.44.0
description: 'What the next [cu] Integrator needs, state at 2 Dec 09:23Z: no code merge since #1773 (CU-977); #1775 (CU-1010) through its ONE fold to its second part (D-137 (22) - (23)); the 06:30 - 08:25Z freeze records lanes landed with MATCH, one records stack landed at its top PR; era rosters, held-out and review rounds landed; owed live closes re-queued under the new cu-verifier holder.'
status: unverified
grounded_in:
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

**State (2 Dec 09:23Z).** Planned handover (D-129) at a natural break, no gate, boundary or own window running. The holder seated 05:58Z took the queue over at the STAND-DOWN cursor on fresh runner and launcher names. No code merge in this shift: main code stays 574a2ece7 (#1773, CU-977); main moved by records only.

**Policy line (D-137 (22) - (23)).** CU-1010 went green first on current main and was pushed as #1775; round-1 in-class under-asks made its ONE fold, and a held-out over-ask left inside the fold's own free side made its second part. Each time the integrator OK read and gate came off at once and no OK carried. Next: the #1775 second part's test1, or CU-978's - the first green on current main takes the round.

**Records.** The 06:30 - 08:25Z freeze ran records lanes back to back; each landing tree MATCH, the pre-lane stamp and CU-id facts re-read when the lane opens. Under host load a lane takes about 13 minutes: one merged in its last second (MATCH read by hand), one was cut before its merge and re-booked as the same window. A records stack lands once at its top PR (the cu-developer-one stack as #1776). A stamp after its commit was caught before any OK and fixed by a re-stamp and re-push. Era roster swaps and held-out and review rounds landed in minutes.

**Queue.** Records lanes in order, each followed by one owed live close; the 10:50:30Z requeue; the 3 Dec dailies armed.

**Lessons.** Book a seat's windows with its exact launcher labels - an added word skipped a boundary. Write 'no desktop' in node labels; a label with only NO_DESKTOP was deferred past the Last War slot. Hold a swapping seat's lines until its successor re-arms them.

**Archives.** WAIT under the cu-coordinator ruling.
