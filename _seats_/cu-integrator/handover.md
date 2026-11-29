---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T07:05:00Z
level: L2
version: 7.26.0
description: 'What the next [cu] Integrator needs on 29 Nov from 07:05Z: CU-866 landed, CU-773 and CU-902 each fold after 08:25Z then re-review and gate, the freeze runs node-only lanes, the closes owed and the records lanes.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 05:02Z (a build that opened first runs; the gate right after it), 05:57Z (#1641 fold), 05:59Z and 06:08Z (node-only lines in the freeze, D-116 (1)), 06:09Z (records-only main moves need no re-merge), 06:19Z (#1642 fold, CU-931 folds in), 07:03Z (D-129 replacement in the freeze)'
  - source: 'decisions D-116, D-119, D-120, D-122, D-123, D-126, D-128, D-129, D-131, D-132, D-133'
---

# [cu] Integrator - handover

**State (29 Nov 07:05Z).** Landed with tree MATCH: #1637 (CU-866) on a fresh full two-phase gate with three non-author OKs at the exact head and the OK list posted; records #1625, #1635, #1638, #1639, #1640; roster and records lanes in the github-era reflection repository. Superseded records PRs (#1618, #1627, #1628, #1632, #1634) are closed unmerged.

**Policy line (one policy PR at a time), after 08:25Z.** CU-773 (#1642, cu-developer-one): its fold (the live NOT OK found an over-ask the PR made; CU-931 folds in), boundary, one re-OK round at the fold head (held-out, developer cross-check, live), then its gate. Then CU-902 (#1641, cu-developer-two): fold, boundary, re-OK round, gate. Then the CU-662 trio, #1521 last.

**Gate first.** Book the gate line before the next slot opens: a reviewer's DONE releases its window and the next line opens within seconds. A build that opened first runs; the gate goes right after it.

**Hold words.** The review check reads '#N ... not yet' in any message as a hold on #N. A message read by hand as no hold goes into the integrator's review-override list; test the check before a gate.

**Freeze 06:30-08:25Z.** Node-only lines may run until 07:56Z (records lanes, held-out and cross-check windows, node-only closes); anything with headless pages, the desktop, the lock, a build or a gate waits for 08:25Z; 08:00-08:25Z is the named slot alone.

**Closes owed (cu-verifier, merge order, headless pages, after 08:25Z).** CU-856, #1604, #1605, #1606, #1615, #1616, #1623, #1624, #1629, #1630, #1631, #1633.

**Records lanes.** computer-use #1643, #1644, this handover; github-era records PRs as their OKs land, in their Split order. Archives of earlier integrator sessions wait for the owner's ruling.
