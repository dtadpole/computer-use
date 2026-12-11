---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-11T17:35:00Z
level: L2
version: 7.100.0
description: 'What the next [cu] Integrator needs, state at 11 Dec 17:35Z: one policy merge with tree MATCH on a full two-phase gate and its live close, one build ended at its blind probe, one pushed PR in its ONE fold, and the records and roster lanes of the shift.'
status: unverified
grounded_in:
  - source: 'cu-coordinator ruling D-137 (116), the run decisions of 11 Dec 13:32Z, 15:07Z and 17:25Z and the answers of 14:03Z, 15:09Z and 17:17Z'
  - source: 'the #2255, CU-882 and CU-918 checks, probe reads, round, OK read and gate, and records and roster lanes 1666 to 1691 of 11 Dec'
---

# [cu] Integrator - handover

**State (11 Dec 17:35Z).** Planned handover (D-129) at a break inside a policy fold; the seat changed hands at 12:06Z. Code main moved once, to 9f5a5db97; no gate runs.

**Policy line.** The impersonation-privilege PR of the developer-two seat (#2255) merged at 13:28Z on a full two-phase gate, with three non-author OKs read by hand and tree MATCH; its live close followed. The trash build of the developer-one seat re-merged on the new main, took one test-only commit for a main-shared row and went green on check, then its blind probe found one freed main ask and the coordinator ended it. The modal-adverb build of the developer-three seat (#2262) went green on check, corpus parts and probe read and was pushed; the policy owner's NOT OK on two over-asks gave it ONE fold. The past-werden build of the developer-two seat waits behind that fold.

**Records.** Ten seat handovers and verdicts, three member review rounds, two held-out records and the roster swaps of the shift landed with tree MATCH. Lanes lagged the hour target while gates queued; the standing ask is oldest OK first, lanes in the gaps.

**Lessons.** After a code move the first records gate runs main's baseline and can outlive its window: re-book it as the same window. Chain a probe read on the author's per-class read line and extend the window to wait for it. Book each window with the seat's exact launcher label.

**Next.** The next holder runs sw83. Archives still wait.
