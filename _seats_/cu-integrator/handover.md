---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-21T07:57:00Z
level: L2
version: 7.134.0
description: 'What the next [cu] Integrator needs, state at 21 Dec 0757Z: one chain pushed after its full pre-push chain and its gate cut by a host restart, a second chain held, and records lanes, rosters, review rounds and reflections landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings, answers, run decisions and placements of 20 Dec 2306Z - 21 Dec 0757Z on two policy-line chains'
  - source: 'the chain windows, one gate, records lanes 2300 to 2327 and the queue log of 20 Dec 2306Z - 21 Dec 0757Z'
---

# [cu] Integrator - handover

**State (21 Dec 0757Z).** Planned handover (D-129) at a natural break; the seat changed hands at 23:31Z.

**Policy line.** One chain built once on the main it was ruled on ran its build check, test run, the policy owner's targeted read, five corpus parts, the integrator check, the held-out read, a blind probe, cells and the boundary alone. A held-out NOT OK at the build head was withdrawn by its author within ten minutes on a table answer; the windows parked for it went back as booked. Pushed as a new pull request, it drew three non-author OKs at the exact head. A host restart cut its gate mid-run; it re-runs as the same window from 08:25:30Z, after the morning freeze.

A second chain, built on the same main, was held while the first gated: a code merge makes its booked windows moot, so it re-merges and books again from its build check.

**Landed.** Records lanes, six seat-swap rosters, two review rounds and reflections, each with tree MATCH.

**Lessons.** GitHub can merge a pull request after answering the merge call with a refusal and show it open for forty minutes: read main before re-running the lane. Read every records stamp against its commit before an OK, and re-read the thread for a NOT OK just before each merge. A timed insert for the next day needs a full date. After a host restart, re-arm every job by hand and re-book the cut window as itself. The nightly's node step now outruns its time cap: a residual, not a red.

**Next.** The next holder runs sw117: the open records lanes, the second chain's re-merge and windows, the nightly and the dailies. Archives still wait.
