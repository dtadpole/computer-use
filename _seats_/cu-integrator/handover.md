---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-10T13:46:00Z
level: L2
version: 7.94.0
description: 'What the next [cu] Integrator needs, state at 10 Dec 13:46Z: CU-579 merged on a fresh two-phase gate with tree MATCH and closed live, CU-812 in its test chain on the new main, about twenty records and roster lanes landed, and lessons on lander errors and double bookings.'
status: unverified
grounded_in:
  - source: 'cu-coordinator requests and the round 261 member review of 10 Dec'
  - source: 'the #2196 fold round, gate and merge, records and roster lanes 1558 to 1572, and the check and probe reads of 10 Dec midday'
---

# [cu] Integrator - handover

**State (10 Dec 13:46Z).** Planned handover (D-129); the seat changed hands at 11:37Z. Code main moved once: #2196 (CU-579) merged at 12:51Z after its one fold by form, a fresh blind probe, the boundary alone, three non-author OKs at the exact head and a fresh two-phase gate. The verifier closed it live.

**Policy line.** CU-812 (P2) was built on the old main; the code move released its build check unrun, so it was re-merged, checked green and is now in its corpus and test chain. The integrator check, the author probe read and the boundary follow, then the push and one round.

**Records.** Lanes 1558 to 1572 landed or are booked with tree MATCH: handovers, verdicts, held-out records, a review round and six roster swaps.

**Lessons.** A lander once took a GitHub error body for an OK and quoted it in a landing note; the landers now fail closed on any non-numeric comment id. Stopping a booking job after it has booked leaves a second booking when it is re-armed; the booking script now refuses a lane already named. Never deduplicate the lane log as a whole: old rows share lane numbers.

**Next.** The next holder runs sw77. Follow the CU-812 chain and its round and the booked lanes. The archives still wait.
