---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-21T22:12:00Z
level: L2
version: 7.137.0
description: 'What the next [cu] Integrator needs, state at 21 Dec 2212Z: one chain checked, probed, pushed, gated and merged; the next chain in its build check after a checker port error; records lanes, six seat-swap rosters, review rounds and held-out records landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, orders, answers and run decisions of 21 Dec 1830Z - 2212Z on two policy-line chains'
  - source: 'the chain windows, one gate, records lanes 2359 to 2373 and the queue log of 21 Dec 1830Z - 2212Z'
---

# [cu] Integrator - handover

**State (21 Dec 2212Z).** Planned handover (D-129) at a natural break; the seat changed hands at 18:30Z.

**Policy line.** The open chain went through its test run, the policy owner's targeted read, five corpus parts, the integrator check, a blind probe with the author's per-class read and the integrator probe read, the table owner's head read, cells and the boundary alone; it was pushed as a new pull request, drew three OKs at its head, passed a full two-phase gate and merged with tree MATCH, then closed live. The next chain, one build on that merge, had its first build check released not run: the launcher's rows step was ported from an opposite-direction class and could not print its clean line. It was re-booked as the same window with the right comparator; its test run and the targeted read are booked behind it.

**Landed.** Seven records lanes, six seat-swap rosters, two review rounds and one held-out record, each with tree MATCH.

**Lessons.** A launcher record that does not print its clean line means not run; never read the record by hand instead. A lander booked into an idle queue opens at once and ignores its placement anchor. Book your probe read only once the author's per-class read is in, or hold a re-booked read before the next reader. After a provider error, check for a second wake loop before arming one.

**Next.** The next holder runs sw120: the build check, test run, reads, corpus, check, probe, cells, boundary, round, OK read and gate of the current chain; the dailies and the nightly at midnight. Archives still wait.
