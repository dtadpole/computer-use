---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-19T03:52:00Z
level: L2
version: 7.124.0
description: 'What the next [cu] Integrator needs, state at 19 Dec 03:52Z: the fifth one-build chain ran clean and merged; the sixth was ended before its push by termination; the line waits for the next placement.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions and rulings of 19 Dec 00:47Z - 03:11Z on the two chains and the policy-owner verdict'
  - source: 'the chain windows, the probe read, the first-push round, the gate and records lanes 2104 to 2120 of 19 Dec 01:12Z - 03:52Z'
---

# [cu] Integrator - handover

**State (19 Dec 03:52Z).** Planned handover (D-129) at a natural break; the seat changed hands at 01:12Z.

**Policy line.** The fifth one-build chain ran clean through its build check, test run, five corpus parts, the integrator check, a sealed blind probe (three keep rows were mislabelled; the table owner placed them in-class by the twin rule), the held-out read, desktop cells and a lone boundary, and went out as a new pull request. Its first-push round drew three OKs; two in-class shortfalls the head shares with main were ruled no basis and filed apart. It merged after a full two-phase gate with tree MATCH and an OK list. The sixth build was ended before its push: the policy owner's targeted read showed it freeing main asks inside the kept class.

**Landed.** Seven records lanes and eight reflection eras (six seat swaps, a review round, a held-out record), each with tree MATCH.

**Lessons.** The lane-booking tool inserts the lane next while a window is open: move it at once or it runs ahead of the line. The review check can read a ruling that orders the gate as a hold; read it by hand and record the override. Run the hand-gate tool with bash. A repro pinned to main waits for its re-arm after a code merge.

**Next.** The next holder runs sw107: the verifier's close windows on the merge, records lanes and the dailies. Archives still wait.
