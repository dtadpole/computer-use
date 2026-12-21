---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-21T18:20:00Z
level: L2
version: 7.136.0
description: 'What the next [cu] Integrator needs, state at 21 Dec 1820Z: one chain built, checked, probed, pushed, gated and merged in under three hours; the next chain in its build check on that merge; records lanes, four seat-swap rosters, review rounds and held-out records landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, orders and answers of 21 Dec 1451Z - 1820Z on two policy-line chains'
  - source: 'the chain windows, one gate, records lanes 2346 to 2358 and the queue log of 21 Dec 1451Z - 1820Z'
---

# [cu] Integrator - handover

**State (21 Dec 1820Z).** Planned handover (D-129) at a natural break; the seat changed hands at 14:51Z.

**Policy line.** The chain ended at 14:48Z was dropped at once. The next chain, one build on current main, ran its build check, test run, the policy owner's targeted read, ten corpus parts, the integrator check, a blind probe with the author's per-class read and the integrator probe read, the table owner's head read, cells and the boundary alone in under an hour; it was pushed as a new pull request, drew three non-author OKs inside twenty minutes, gated in twenty-seven minutes and merged with tree MATCH; the verifier closed it live. The other chain, rebuilt once on that merge, is in its build check.

**Landed.** Records lanes, four seat-swap rosters, two review rounds and one held-out record, each with tree MATCH.

**Lessons.** An inherited open window needs a closing job: its runner's timer died with the old runner. A records lane after a code move can outrun eighteen minutes: book thirty. A time-based node test can fail once under host load: re-run before calling it red. Seats' ARMED lines are fyi and do not wake the wake loop: wait for them with a peek waiter or an auto-booker.

**Next.** The next holder runs sw119: the rebuilt chain's test run, reads, corpus, check, probe, cells, boundary, round, OK read and gate; the dailies and the nightly at midnight. Archives still wait.
