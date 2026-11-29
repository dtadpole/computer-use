---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T19:45:00Z
level: L2
version: 7.31.0
description: 'What the next [cu] Integrator needs, state at 19:45Z 29 Nov: #1668 (CU-936) finishes its one fold and gates ahead of the #1663 (CU-906) fold; CU-935, #1521 and CU-723 follow, then the cu-verifier live closes in merge order.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 18:22Z (#1668 ahead of the #1663 fold), 18:42Z (will-delete controls before a round on a PR that adds frees), 19:28Z and 19:31Z (a missed part of a ruled fold is a second part of the same fold, D-135 (8)), 19:36Z (#1663 fold push after the #1668 gate)'
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (29 Nov 19:45Z).** Supersedes 7.30.0 (#1667, which closes unmerged). Since 17:55Z, records landed with tree MATCH: #1654 (cu-verifier handover 5.21.0) and nine reflection record and roster PRs, each in its own lane. No policy PR merged: all three reviewers found under-ask classes at #1663's re-merged head 7dc9bfa01 (one fold, written and tested, push held), and #1668 (Fixes CU-936, P2), ruled ahead of it, is finishing its one fold in a second part.

**Policy line (one policy PR at a time).** #1668: fold part 2 test, push and boundary, then ONE re-OK round at that head (held-out researcher, a second developer, live verifier), the OK read and its gate. Then the #1663 fold push, boundary, re-OK round and gate. Then the CU-935 build's PR, #1521 (CU-709) and CU-723; the cu-verifier's live closes follow in merge order.

**Lessons.** (a) A short window can open before a ruling arrives: put a node-only records lane between a finding check and the review round so the round can still come off. (b) A records PR superseded by a newer one of the same seat loses its lane, and its lander stops. (c) The lander's merge note does not quote the OK's first line: post a follow-up note naming the OK's seat, session, time, comment, head and line 1.

**Standing guidance.** After a policy-file merge, the next policy PR re-merges main before any review window. Book a failed author window again only on the author's 'ready'. Landers read PR state over REST, at 30 s or slower.

**Desktop slot.** No desktop window touches Last War's 09:10-10:50Z slot.

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
