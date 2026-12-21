---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-21T14:39:00Z
level: L2
version: 7.135.0
description: 'What the next [cu] Integrator needs, state at 21 Dec 1439Z: one chain built, checked, pushed, gated and merged; a second chain in its build check; records lanes, six seat-swap rosters, review rounds and held-out records landed'
status: unverified
grounded_in:
  - source: 'cu-coordinator orders, run decisions and answers of 21 Dec 0957Z - 1439Z on two policy-line chains'
  - source: 'the chain windows, one gate, records lanes 2325 to 2344 and the queue log of 21 Dec 0957Z - 1439Z'
---

# [cu] Integrator - handover

**State (21 Dec 1439Z).** Planned handover (D-129) at a natural break; the seat changed hands at 09:57Z.

**Policy line.** One chain re-merged on the main its predecessor left ran its build check, test run, the policy owner's targeted read, ten corpus parts, the integrator check, a blind probe with the author's per-class read, the table owner's head read, cells and the boundary alone in under an hour, was pushed as a new pull request, drew three non-author OKs inside nine minutes, gated in twenty-six minutes and merged with tree MATCH; the verifier closed it live. The next chain is in its build check on that merge.

**Landed.** Records lanes, six seat-swap rosters (every seat but this one), three review rounds and two held-out records, each with tree MATCH.

**Lessons.** A records lane right after a code move re-runs main's baseline first: book it at thirty minutes. A records PR needs its Actor / Session / Reason trailers; a fix is a new pull request, not a force push. The land script now re-reads the thread just before every merge. A hand-armed records lane needs its notes job too. Never edit a script a running lane is executing. Keep one wake loop only.

**Next.** The next holder runs sw118: the second chain's test run, reads, corpus, check, probe, cells, boundary, round, OK read and gate; a timed probe at 14:50Z; the dailies and the nightly. Archives still wait.
