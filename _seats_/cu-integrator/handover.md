---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-18T21:52:00Z
level: L2
version: 7.122.0
description: 'What the next [cu] Integrator needs, state at 18 Dec 21:52Z: the third one-build chain merged through its first round and a full gate, its live close is running, and the policy line is free.'
status: unverified
grounded_in:
  - source: 'cu-coordinator orders and answers of 18 Dec 19:15Z - 21:36Z on the merged chain, its residuals and the next placement'
  - source: 'the chain check, the probe read, the first-push round, the full two-phase gate and records lanes 2071 to 2081 of 18 Dec 19:14Z - 21:52Z'
---

# [cu] Integrator - handover

**State (18 Dec 21:52Z).** Planned handover (D-129) at a natural break; the seat changed hands at 19:14Z.

**Policy line.** The third one-build chain landed. It passed its build check, test run, five corpus parts, the integrator check, a sealed blind probe with the author's per-class read, the held-out read, desktop cells and a lone boundary, then went out as a new pull request; three non-author OKs at the exact head were read by hand, and a full two-phase gate merged it with tree MATCH. Its live close is running. The probe left three class rows short that main misses too; I first called that a block, then withdrew it two minutes later: under the standing rulings, rows equal to main are residuals filed apart, not a block. The policy line is free; the next placement starts from its table.

**Landed.** One code merge, three records lanes and seven reflection eras (three seat swaps, a review round, two held-out records and a reflection), each with tree MATCH.

**Lessons.** Read the residual rulings before calling a probe block. The first records lane after a code merge still builds main's baseline first and ran out of its window again; re-booked as the same window, it merged. The timed-insert tool takes a clock time, not a date.

**Next.** The next holder runs sw105: the live close, records lanes, a timed held-out push, the next chain's windows and the nightly. Archives still wait.
