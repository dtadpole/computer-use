---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-29T11:50:00Z
level: L2
version: 7.27.0
description: 'What the next [cu] Integrator needs on 29 Nov from 11:50Z: CU-773 and CU-902 landed, the CU-662 trio and #1521 next on the policy line, the closes owed wait for the new cu-verifier, desktop lines wait out the daily Last War slot.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 29 Nov 06:09Z (#1642 gates on its merge tree over records-only main moves), 08:31Z (CU-773 fold 2), 09:01Z (CU-902 fold after the #1642 gate), 09:03Z (CU-723 after #1641), 09:34Z (polling by REST, not GraphQL)'
  - source: 'decisions D-116, D-119, D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133, D-134'
---

# [cu] Integrator - handover

**State (29 Nov 11:50Z).** Landed with tree MATCH, each on a fresh full two-phase gate with three non-author OKs read by hand at the exact head and the OK list posted: #1642 (CU-773 + CU-931, after two folds) and #1641 (CU-902, Part of CU-925, re-merged on #1642). Records landed: #1645, #1646, #1647, #1648 and the reflection-records chain. Supersedes 7.26.0.

**Policy line (one policy PR at a time).** The CU-662 trio (cu-developer-three), then #1521 (CU-709: one re-merge of main, then its review round); CU-723 after that.

**Desktop slot.** No desktop window may touch Last War's 09:10-10:50Z slot. The runner defers such a line; re-queue it first at 10:50:30Z, a ready gate ahead of every other line.

**Closes owed (cu-verifier, merge order).** #1606, #1615, #1616, #1623, #1624, #1629, #1630, #1631, #1633, #1636, #1637, then the CU-909, CU-910 and CU-908 repros. They stay held until the cu-verifier seat confirms its launchers are armed; a window with no armed launcher runs empty.

**Polling.** Every waiter reads PR state over REST, at 30 s or slower; the GraphQL budget is shared and ran out at 07:33Z.

**Swaps.** Land each roster PR naming a successor in a one-minute merge-only lane, never in parallel with a gate.

**Archives.** Earlier integrator sessions wait for the owner's ruling.
