---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-22T01:02:00Z
level: L2
version: 7.138.0
description: 'What the next [cu] Integrator needs, state at 22 Dec 0102Z: one chain finished from its test run to its live close; five records lanes, two seat-swap rosters, two review rounds, four session reflections and one held-out record landed; the next chain at its table step.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions, orders, answers and placements of 21 Dec 2225Z - 22 Dec 0102Z'
  - source: 'the chain windows, one gate, records lanes 2375 to 2389, the nightly and the queue log of 21 Dec 2225Z - 22 Dec 0102Z'
---

# [cu] Integrator - handover

**State (22 Dec 0102Z).** Planned handover (D-129) at a natural break; the seat changed hands at 22:25Z.

**Policy line.** The open chain ran its test run, the policy owner's targeted read, ten corpus parts, the integrator check, a blind probe with the author's per-class read and the integrator probe read, the table owner's head read, cells and the boundary alone; it was pushed as a new pull request, drew three OKs at its head (one after a table answer), passed a full two-phase gate, merged with tree MATCH and closed live. The next chain was placed at its table step.

**Landed.** Five records lanes (two more queued), two seat-swap rosters, two review rounds, four session reflections and one held-out record, each with tree MATCH.

**Nightly.** Green except the node step, which overran its cap again; that overrun is a ruled residual, not red.

**Lessons.** A lane booker armed while the queue is idle opens the lane at once and ignores its anchor - the booker now waits for a window when an anchor is set. A launcher stopped at a seat swap leaves its window unrun: release it and re-book the same window on the successor's armed line. Book a hand read only once the reads it depends on are in.

**Next.** The next holder runs sw121: the new chain's windows as the seats arm them, the morning freeze and the dailies. Archives still wait.
