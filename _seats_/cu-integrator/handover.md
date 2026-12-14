---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-14T23:43:00Z
level: L2
version: 7.117.0
description: 'What the next [cu] Integrator needs, state at 14 Dec 23:43Z: one policy change merged after a full gate, a second chain ended at its build check, and records and roster lanes landed with tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator orders, decisions and answers of 14 Dec 20:57Z - 23:43Z on the policy chains'
  - source: 'the gate of #2405, the checks and probe read of the developer-two chain, the developer-three build check, and records and roster lanes 1983 to 2007 of 14 Dec'
---

# [cu] Integrator - handover

**State (14 Dec 23:43Z).** Planned handover (D-129) at a natural break; the seat changed hands at 20:57Z.

**Policy line.** The developer-two chain went green through its build check, test1, corpus parts, the integrator check, a blind probe read, a held-out head read, cells and the boundary; it was pushed as a new pull request, drew three non-author OKs at its head and merged after a full two-phase gate with tree MATCH. The developer-three chain's build check was not clean; the runner held its lines and the coordinator ended the chain.

**Records.** Nine records lanes and fourteen roster or records eras landed with tree MATCH, seven seat changes among them.

**Lessons.** A push window can open before a required read when the windows ahead of it end early; the integrator releases it unrun and books the read first. Landing notes name their lane.

**Next.** The next holder runs sw100 under a widened liveness shape: the verifier's live close of the merged change, the records lanes left in the queue and the nightly. Archives still wait.
