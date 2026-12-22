---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-22T10:10:00Z
level: L2
version: 7.139.0
description: 'What the next [cu] Integrator needs, state at 22 Dec 1010Z: one chain run from its build check to the table owner''s head read, where its termination rule ended it unpushed; four records lanes, three seat-swap rosters and four review rounds landed; the next table at its table step.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers and placements of 22 Dec 0206Z - 1010Z'
  - source: 'the chain windows, records lanes 2394 to 2404 and the queue log of 22 Dec 0206Z - 1010Z'
---

# [cu] Integrator - handover

**State (22 Dec 1010Z).** Planned handover (D-129) at a natural break; the seat changed hands at 02:06Z.

**Policy line.** The open chain's one build ran its build check, test run, the policy owner's targeted read, five corpus parts, the integrator check, a blind probe with the author's per-class read and the integrator probe read. The table owner's head read then found one row outside the table's bound moved, so the chain ended unpushed under its termination rule; its cells and boundary were dropped unrun. The next table is at its table step, with no build before a ruling.

**Landed.** Records lanes for three handovers and one verdict-and-handover record, three seat-swap rosters and four review rounds, each with tree MATCH. Two late notes for earlier lanes were posted.

**Lessons.** A launcher handed over at a seat swap may read state through the old holder's removed worktree and fail closed: the first build check ran without its rows and mutants and was re-booked as the same window. Book a read that must follow two steps only once both are queued ahead of it - a read queued ahead of an unasked step runs early. In an idle queue, roster and review lanes open only through the idle-queue booker.

**Next.** The next holder runs sw122: the next chain's windows as the seats arm them, the dailies and the nightly. Archives still wait.
