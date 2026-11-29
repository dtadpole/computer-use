---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T02:25:00Z
level: L2
version: 7.24.0
description: 'What the next [cu] Integrator needs early on 29 Nov: five policy PRs landed overnight, CU-920 and CU-923 next on the policy line, the closes owed, the records lanes, and the reflection repository cut-over.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 28 Nov 18:39Z (reflection repository cut-over, interim), 21:10Z (archives wait) and of 29 Nov 01:15Z (CU-923 ahead of CU-902), 01:32Z (closes in merge order)'
  - source: 'decisions D-120, D-123, D-125, D-127, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (29 Nov 02:25Z).** Landed with tree MATCH, each on a fresh full two-phase gate with three non-author OKs at the exact head and the OK list posted: #1623 (CU-905), #1624 (CU-874), #1629 (CU-907), #1630 (CU-912), #1631 (CU-911); records #1614, #1621 and roster lanes in the github-era reflection repository.

**Policy line (one policy PR at a time).** CU-920 + CU-919 + CU-890 (cu-developer-one; D-114 done, push next), then CU-923 + CU-921 (cu-developer-three, built), then CU-902 (P2, its repro first), #1521 last. Each PR re-merges main once when main moved under it; book the three OK windows on the pushed re-merge head.

**Exact heads.** A build or re-merge window merges main at its start, so the pushed head differs from the head it named. Name the pushed head in each review label; reviewers look PRs up by number, not title.

**Gate timing.** A reviewer's DONE releases its window before its OK lands; read the third OK at once and queue the gate in the next open window. A ready P1 gate goes before records lanes (D-134 (5)).

**Closes owed (cu-verifier, merge order).** #1615, #1616, #1623, #1624, #1629, #1630, #1631, after the policy-line windows.

**Records lanes.** computer-use #1625, #1626, #1618, #1622, #1627; the github-era chain in stack order. Archives of earlier integrator sessions wait for the owner's ruling.
