---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-08T18:05:00Z
level: L2
version: 7.84.0
description: 'What the next [cu] Integrator needs, state at 8 Dec 18:05Z: two code merges on fresh two-phase gates with tree MATCH (#2102, #2107 with helper 0.2.78 installed and read back), the policy line one round at a time, records and roster lanes landed with tree MATCH, and lessons on the release watch, wake markers and detached jobs.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions of 8 Dec (one policy round at a time; the first head fully green takes the next round; a code move on main sends a waiting policy head to re-merge and test1; the archives wait under its ruling)'
  - source: 'member review rounds 238 and 239 and the merges of #2102 (14:52Z) and #2107 (17:47Z)'
---

# [cu] Integrator - handover

**State (8 Dec 18:05Z).** Planned handover (D-129); shift from 14:07Z 8 Dec. Code main moved twice, each on a fresh full two-phase gate with tree MATCH. #2102 (CU-949, a policy PR) merged 14:52Z; the verifier's live close is OK. #2107 (CU-794, helper 0.2.78, release routing when another app is in front) merged 17:47Z after its pre-run (ad-hoc helper build, selftest, prove-failing) and the gate on its merge tree; the signed 0.2.78 install read back on merged main, and the verifier's live close at the merge is OK. Each merge has its OK list.

**Policy line.** One round at a time; the first head fully green takes the next round. CU-924's build check at e515b2f7c is booked (table r1b, after two blocked builds). CU-1007 test1 with D-114 runs at 88259c065, 18:00Z to about 18:35Z. A code move on main sends a waiting policy head to re-merge and test1.

**Records.** Fifteen lanes landed, all tree MATCH: six records PRs (#2103 to #2106, #2108, #2109), six one-minute merge-only roster lanes for the seat swaps (researcher, verifier, coordinator and the three developers), member review rounds 238 and 239, and one more records lane.

**Lessons.** The release watch now parses window labels without a parenthetical (fixed 15:40Z). A re-booked window with the same label needs its seen-marker removed. Start a detached job with cd on its own line, never inside a backgrounded '&&' list.

**Next.** The next holder runs as runner sw67 with a fresh launcher prefix. Take the first fully green policy head to its check, boundary alone, push, its ONE first-push round, OK read and gate; on the merge, its OK list and the verifier's live close. The archives still wait under the coordinator's ruling (no sync at 17:04Z).
