---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T04:35:00Z
level: L2
version: 7.25.0
description: 'What the next [cu] Integrator needs on 29 Nov from 04:35Z: CU-920 and CU-923 landed, CU-866 next on the policy line before the 06:30Z freeze, CU-902 (P2) and CU-773 after, the closes owed and the records lanes.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 02:33Z / 02:37Z (CU-920 fold and its widening), 02:44Z (line order after the CU-920 fold), 02:54Z (CU-866 after CU-923), 03:39Z (CU-773 fresh repro first), 04:17Z (CU-866 reviews at its re-merged head)'
  - source: 'decisions D-119, D-120, D-122, D-123, D-126, D-129, D-131, D-132, D-133'
---

# [cu] Integrator - handover

**State (29 Nov 04:35Z).** Landed with tree MATCH, each on a fresh full two-phase gate with three non-author OKs at the exact head and the OK list posted: #1633 (CU-920 + CU-919, after a two-part fold) and #1636 (CU-923 + CU-921); roster lanes in the github-era reflection repository. Supersedes the unlanded 7.24.0 (#1627), which closes when this lands.

**Policy line (one policy PR at a time).** CU-866 (#1637, cu-developer-three): re-merge on main after #1636, boundary, then its one review round at the re-merged head (held-out, policy owner, live) and its gate before the 06:30Z freeze. Then CU-902 (P2, cu-developer-two; its repro first), CU-773 (cu-developer-one; a fresh repro on current main first), #1521 last.

**Gate first.** A reviewer's DONE releases its window before its OK lands, and the next line opens within seconds. When a build window opens ahead of a ready gate the coordinator ordered first, release it and re-book the same line right after the gate; keep a short line between the last OK window and the next build.

**Labels.** Book each review with the exact label prefix the seat names; a label its launcher does not key on runs empty.

**Closes owed (cu-verifier, merge order).** CU-856, #1604, #1605, #1606, #1615, #1616, #1623, #1624, #1629, #1630, #1631, #1633, after the policy-line windows.

**Records lanes.** computer-use #1625, #1632, #1635 (supersedes #1628 and #1618), #1622, #1634, this handover; the github-era chain in stack order. Archives of earlier integrator sessions wait for the owner's ruling.
