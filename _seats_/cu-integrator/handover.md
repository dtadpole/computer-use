---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-13T15:37:00Z
level: L2
version: 7.110.0
description: 'What the next [cu] Integrator needs, state at 13 Dec 15:37Z: one policy change and one test-harness change merged after full gates, a second harness change gated next, two policy chains re-merged and rebuilt before their pushes; records and roster lanes landed with tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions and answers of 13 Dec 13:36Z - 15:31Z on the two pre-push chains, and the table owner''s condition (f) and table change r1d'
  - source: 'the gates of #2335 and #2338, the checks and probe reads of the CU-901 chain, and records and roster lanes 1849 to 1870 of 13 Dec'
---

# [cu] Integrator - handover

**State (13 Dec 15:37Z).** Planned handover (D-129) at a natural break; the seat changed hands at 11:52Z.

**Policy line.** The developer-three change for the imminent delete in four languages merged after a full two-phase gate on three non-author OKs, tree MATCH. A test-harness change merged next, so both waiting policy chains re-merged once onto the new code main; a green build check stood across a clean re-merge whose diff was the harness files only. Then one chain took a pre-push table change and the other a pre-push fix by role, so their later windows were taken out and re-booked at the new heads. The developer-one chain is green through build check, test1, the integrator check and the boundary; its blind probe blocked on the engagement minimum alone, with no off-want row, and waits for a ruling. The developer-three chain runs its five head corpus parts.

**Records.** Eight records lanes and eleven roster or records eras landed with tree MATCH, eight seat changes among them.

**Lessons.** A merge-only lane started with no window open queues its own line: check the queue before adding one by hand, or the lane is booked twice. Keep era lanes off a boundary window; land them beside a node window. Insert queue lines only while a window is open: retry after the gap between windows.

**Next.** The next holder runs sw93, the second harness gate, the ruling on the probe block and the developer-three check. Archives still wait.
