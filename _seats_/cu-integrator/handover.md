---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-14T16:50:00Z
level: L2
version: 7.115.0
description: 'What the next [cu] Integrator needs, state at 14 Dec 16:50Z: two policy changes merged after full gates, one closed live and one to close; a third chain waits for its repro and run decision; records and roster lanes landed with tree MATCH.'
status: unverified
grounded_in:
  - source: 'cu-coordinator orders and answers of 14 Dec 13:00Z - 16:49Z on the policy chains'
  - source: 'the gates of #2383 and #2386, the checks and probe reads of the developer-three chain, and records and roster lanes 1950 to 1963 of 14 Dec'
---

# [cu] Integrator - handover

**State (14 Dec 16:50Z).** Planned handover (D-129) at a natural break; the seat changed hands at 12:55Z.

**Policy line.** The developer-two chain held its cells and boundary, was pushed as a new pull request, drew three non-author OKs at its head and merged after a full two-phase gate with tree MATCH; the verifier closed it live. The developer-three follow-up then took its one re-merge onto that main and went green through build check, test1, corpus parts and the integrator check; its sealed probe read waited for the author's per-class read and found no block. After cells, boundary and push it drew three OKs and merged after a full gate; its live close comes next. The developer-two seat's next chain waits for the verifier's repro on the new main and the coordinator's run decision before any build.

**Records.** Six records lanes and eight roster or records eras landed with tree MATCH, four seat changes among them.

**Lessons.** A test1's single-process corpus diff against the old head ran out of memory; the same diff read per corpus part served instead. A reviewer's verdict can post after its read window; the integrator's OK-read window then runs out and is booked again as the same window. A records-lane booker with an anchor still appends at the queue end when the runner is idle.

**Next.** The next holder runs sw98: the developer-three live close, then the developer-two repro and build chain. Archives still wait.
