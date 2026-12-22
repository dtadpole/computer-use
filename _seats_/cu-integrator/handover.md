---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-22T18:25:00Z
level: L2
version: 7.141.0
description: 'What the next [cu] Integrator needs, state at 22 Dec 1825Z: one chain merged after its full gate and closed live; the next chain re-merged onto the new main and green through its integrator check; records lanes, six seat-swap rosters and two review rounds landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, orders and placements of 22 Dec 1413Z - 1825Z'
  - source: 'the chain windows, the gate, records lanes 2422 to 2439 and the queue log of 22 Dec 1413Z - 1825Z'
---

# [cu] Integrator - handover

**State (22 Dec 1825Z).** Planned handover (D-129) at a natural break; the seat changed hands at 14:17Z.

**Policy line.** The first chain ran green in its ruled order from three sealed sets: build check, test run, the policy owner's targeted read, corpus main and head parts, the integrator check, a blind probe with both per-class reads, the table owner's head read, desktop cells and the boundary alone. Its new pull request drew three non-author OKs; a table question on untabled rows was answered inside the letter, then the full two-phase gate passed and the merge MATCHed. The verifier closed that part live. The second chain then took the line: one mechanical re-merge onto the new main, then a fresh build check, test run, twin rows, five corpus parts and the integrator check, all green at the merge head. Its blind probe and the integrator probe read come next, then the table owner's held-out read, desktop cells, the boundary alone and a new pull request.

**Landed.** Four records lanes, three spent held-out records, six seat-swap rosters and two review rounds, each with tree MATCH.

**Lessons.** A follow-on chain books only free slots and never displaces the line's windows. Keep records lanes behind the line windows: a booking helper may insert a lane right after the open window, so move it. A roster opened before a records merge needs the stacked read. Run bash-only scripts with bash, and never chain a background job after a cd.

**Next.** The next holder runs sw124: the second chain's remaining windows, its first-push round, the OK read and the gate; records lanes as their OKs come; the dailies and the nightly. Archives still wait.
