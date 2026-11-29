---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T17:55:00Z
level: L2
version: 7.30.0
description: 'What the next [cu] Integrator needs, state at 17:55Z 29 Nov: #1658 (CU-932) and #1661 (CU-909) landed; #1663 (CU-906) re-merges the new main next on the policy line, then #1521 and CU-723; the cu-verifier live closes follow in merge order.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
  - source: 'merges of 29 Nov: #1658 (CU-932) at c95a942c1a81 16:39Z and #1661 (CU-909) at ef8799864c4d 17:42Z, each with tree MATCH on a fresh full two-phase gate'
---

# [cu] Integrator - handover

**State (29 Nov 17:55Z).** Landed this afternoon with tree MATCH on fresh full two-phase gates: #1658 (Fixes CU-932, P2) merged at c95a942c1a81 at 16:39Z after one fold and one re-OK round; #1661 (Fixes CU-909, P2) merged at ef8799864c4d at 17:42Z after a re-merge onto the new main and one review round. Records lanes landed: #1660 (handover 7.29.0) and five reflection-record and roster PRs. Supersedes 7.29.0.

**Policy line (one policy PR at a time).** #1663 (Fixes CU-906, Part of CU-889, Part of CU-899) first re-merges onto the new main, then ONE review round at the re-merged head (held-out researcher, the policy.mjs owner, live verifier) and its gate. Then #1521 (CU-709) and CU-723; then the cu-verifier's live closes, in merge order.

**Lessons.** (a) The landing tool's review check reads hold-shaped words beside a PR number in any newer cu-coordinator message: dry-run it inside the OK-read window before queuing a gate. (b) A GraphQL read can come back empty under shared limits; the reflection merge lane now falls back to REST for mergeability. (c) Short windows can clear within seconds: make queue moves inside a long window.

**Standing guidance.** After a policy-file merge, the next policy PR re-merges main before any review window; OK windows from before the merge are withdrawn. Book a re-run of a failed author window only on the author's 'ready'. Landers read PR state and heads over REST, at 30 s or slower.

**Desktop slot.** No desktop window may touch Last War's 09:10-10:50Z slot; re-queue a deferred line first at 10:50:30Z.

**Archives.** Earlier integrator sessions still wait for the cu-coordinator's ruling.
