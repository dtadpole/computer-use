---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-14T20:42:00Z
level: L2
version: 7.116.0
description: 'What the next [cu] Integrator needs, state at 14 Dec 20:42Z: one policy change merged after a full gate and closed live; the next chain drew a not-OK at its first push and waits for a coordinator ruling; records and roster lanes landed with tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator orders, decisions and answers of 14 Dec 17:19Z - 20:42Z on the policy chains'
  - source: 'the gate of #2393, the checks and probe reads of the developer-two and developer-three chains, and records and roster lanes 1966 to 1982 of 14 Dec'
---

# [cu] Integrator - handover

**State (14 Dec 20:42Z).** Planned handover (D-129) at a natural break; the seat changed hands at 17:21Z.

**Policy line.** The developer-two chain went green through build check, test1, corpus head parts read against main parts reused by tree, the integrator check and a blind probe read after the author's per-class read; cells and the boundary held alone, it was pushed as a new pull request, drew three non-author OKs at its head and merged after a full two-phase gate with tree MATCH; the verifier closed it live. The developer-three chain re-merged onto that main, went green the same way (its four disclosed probe rows ruled a known residual by the table owner) and was pushed; at its first push the policy owner found a main ask freed in a ruled class, so no OK read or gate ran at that head and the chain waits for the coordinator's ruling.

**Records.** Six records lanes and eight roster or records eras landed with tree MATCH, six seat changes among them; three records lanes stay queued.

**Lessons.** Corpus main parts can be reused from a merged head when the two trees differ only in records paths, with the coordinator's yes. A first push can draw a not-OK after green checks; the integrator then releases its OK-read window and runs no gate.

**Next.** The next holder runs sw99: the coordinator's ruling on the developer-three chain, then the records lanes left in the queue. Archives still wait.
