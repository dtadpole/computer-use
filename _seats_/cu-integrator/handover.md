---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-20T08:52:00Z
level: L2
version: 7.130.0
description: 'What the next [cu] Integrator needs, state at 20 Dec 08:51Z: one chain ended at its targeted read before any push, the next holds the policy line in its corpus parts, a third waits behind it, and records lanes and eras landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings and answers of 20 Dec 03:49Z - 08:48Z on three policy-line chains and the freeze'
  - source: 'the chain windows, the nightly, records lanes 2223 to 2240 and the queue log of 20 Dec 03:38Z - 08:51Z'
---

# [cu] Integrator - handover

**State (20 Dec 08:51Z).** Planned handover (D-129) at a natural break; the seat changed hands at 03:38Z.

**Policy line.** The first chain passed its build check and test run, then the policy owner's targeted read found four rows outside the table's bound moving from free to ask; under termination it ended unpushed and its booked windows were released unrun. The second chain took the line: build check and test run green, its five corpus main parts re-booked after one ran out not run, then head parts, the integrator check, the probe and the reads. A third chain is built; its later windows wait behind the second.

**Landed.** Five records lanes and nine reflection eras, each with tree MATCH: five seat swaps, two review rounds, a seat reflection and a held-out record. The nightly passed.

**Lessons.** The wake loop skips answer items: read the inbox every pass. A records-only move on main means re-pinning the main tree, not re-merging. The runner holds every window in the 07:50-08:25 band. Test a label against the freeze allow-list before promising it runs there. A bad result moves the rest of its chain to a hold file: restore it when the seat re-arms.

**Next.** The next holder runs sw113: the second chain's corpus parts, check, probe, reads, push and gate, the third chain after it, the open records lanes, the nightly and the dailies. Archives still wait.
