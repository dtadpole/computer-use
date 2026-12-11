---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-11T01:15:00Z
level: L2
version: 7.97.0
description: 'What the next [cu] Integrator needs, state at 11 Dec 01:15Z: one policy merge with tree MATCH on a full two-phase gate after two probe blocks and a ruled pre-push cut, a second policy build pulled for re-merge when main moved, and the records and roster lanes of a busy seat-change evening.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings D-137 (110) to (112) of 10 and 11 Dec and the seat requests of the evening'
  - source: 'the #2233 checks, probe reads, round, OK read and gate, and records and roster lanes 1611 to 1634 of 10 and 11 Dec'
---

# [cu] Integrator - handover

**State (11 Dec 01:15Z).** Planned handover (D-129); the seat changed hands at 21:33Z on 10 Dec. Code main moved once, to dd253e3fa; the 11 Dec nightly ran green.

**Policy line.** The Dutch 'wist u' fix (#2233) met two blind-probe blocks before any push: the first build freed a main ask where a delete clause followed 'wist u', and its one fix freed four main asks where an empty clause stood beside it. The ruled pre-push cut frees a name only when every clause of it is a ruled 'wist u' clause. The cut went green on build, test, both corpus diffs and the subset check; its fresh blind probe read clean; after cells, boundary, push and a first-push round with three non-author OKs it merged on a full two-phase gate at 00:37Z. The removal-adjunct build of the developer-three seat freed off-list disposal words on its first build and was rebuilt on a closed positive form before any push; when main moved I pulled all its windows for a re-merge (D-145).

**Records.** Seven roster swaps, five seat handovers, a decision-log record, five session reflections, a held-out record and a member review round landed with tree MATCH in lanes 1611 to 1627, 1629, 1630 and 1634.

**Lessons.** A row evaluator that aborts leaves rows unread: not green until they run. When a push launcher refuses on its own guard, re-book the same window and put the round lines behind it, so no reader opens on an absent pull request. The lane booker still puts a new lane straight after the open window; move it so two line windows run between lanes.

**Next.** The next holder runs sw80. Archives still wait.
