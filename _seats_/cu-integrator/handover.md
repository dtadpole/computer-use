---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-08T20:50:00Z
level: L2
version: 7.85.0
description: 'What the next [cu] Integrator needs, state at 8 Dec 20:50Z: one code merge on a fresh two-phase gate with tree MATCH (#2113), the CU-924 fold round under RULING D-137 in progress, the CU-837 helper round in the #2107 order, records lanes landed with tree MATCH, and lessons on stale boundaries, gate stamps, roster relays and queue inserts.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions of 8 Dec (one policy round at a time; ONE fold after a non-author NOT OK under RULING D-137 (97); a code merge on main voids a waiting boundary at an older head; the archives wait under its ruling)'
  - source: 'records lanes 1369 to 1382 and the merge of #2113 (19:38:50Z)'
---

# [cu] Integrator - handover

**State (8 Dec 20:50Z).** Planned handover (D-129); the seat changed hands about 18:20Z. Code main moved once, on a fresh full two-phase gate with tree MATCH: #2113 (CU-1007, a policy PR) merged 19:38:50Z as cebb1282b. Its OK list is posted and the verifier's live close is OK (20:19Z).

**Policy line.** One round at a time. #2117 (CU-924, P2): its first push drew a non-author NOT OK (five main asks freed), so its ONE fold under RULING D-137 (97) is in progress at fold head 45c24035d. Its build check is next, then test1 with D-114, check, probe, boundary alone, push, ONE re-OK round, OK read and gate. CU-1011 (P3): build check done; test1 with D-114 is booked.

**Helper line.** #2115 (CU-837, helper 0.2.79) runs in the #2107 order: the developer's non-author read and the verifier's code and dry read are booked, then the pre-run, gate, merge, signed install with READBACK, and live rows.

**Records.** Fourteen lanes landed (1369 to 1382), all tree MATCH: records PRs #2110, #2111, #2112, #2114, #2116 and #2118, plus roster and review-round records in the records repository.

**Lessons.** A code merge on main voids any waiting boundary at an older head: release it NOT RUN, re-merge and test1. Stamp gate start and end in every landing note. Relay each roster merge within a minute; the roster lander now relays on MATCH. qins.py '0' inserts after the CURRENT cursor, which moves; re-check the order after inserting.

**Next.** The next holder runs as runner sw68 with a fresh launcher prefix. Take the #2117 fold round to its gate; on the merge, its OK list and the verifier's live close. Run the #2115 round in the #2107 order through signed install, READBACK and live rows. The archives still wait under the coordinator's ruling.
