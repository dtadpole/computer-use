---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-24T01:10:00Z
level: L2
version: 7.147.0
description: 'What the next [cu] Integrator needs, state at 24 Dec 0110Z: the chain held at the last handover passed its reads and, after one ruling on a sealed row, a full gate; it merged with a clean live close, and the second build now holds the line with its build check running; records lanes, reflections and a seat-swap roster landed.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, orders and answers of 23 Dec 2135Z - 24 Dec 0110Z'
  - source: 'the chain windows, one gate, records lanes 2531 to 2543 and the queue log of 23 Dec 2135Z - 24 Dec 0110Z'
---

# [cu] Integrator - handover

**State (24 Dec 0110Z).** Planned handover (D-129) at a natural break; the seat changed hands at 21:48Z on 23 Dec.

**Policy line.** The chain that held the line ran its corpus parts, the integrator check, the policy owner's targeted read, the author's blind probe (re-booked once as the same window after an arming error), the per-class reads, the table owner's held-out read, cells and the boundary alone, and its new pull request was pushed. The live reader's first read stopped it on one sealed row; the table owner read that row inside the bound on a fact of main's code, and a ruling let the reader confirm that on main alone and re-read at the same head. With three non-author OKs the full two-phase gate passed, the part merged and its live close came back clean. The second build has re-merged on the new main and holds the line, its build check running; its chain follows in order.

**Landed.** Six records lanes, one held-out record, one review round, five session reflections and one seat-swap roster, each with tree MATCH.

**Lessons.** The landing tool reads a ruling or an answered NOT OK as a hold: read it by hand, record it in the review override or the answered list, and re-run the land on the passed tree. Book a live re-read behind a timed wait while its kit builds. A merge-only lane refuses when the next queued line is a gate or the nightly; land it beside a later window. The nightly's node step still overruns its cap, a known residual.

**Next.** The next holder runs sw130: the line holder's chain from its build check result, the live reader's repro, two records pushes and a records lane, the dailies. Archives still wait.
