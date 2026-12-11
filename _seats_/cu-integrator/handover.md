---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-11T11:37:00Z
level: L2
version: 7.99.0
description: 'What the next [cu] Integrator needs, state at 11 Dec 11:37Z: one policy merge with tree MATCH on a full two-phase gate after a probe candidate read by the table owner and a re-booked push, a second policy build green and waiting for its re-merge, and the records and roster lanes of the shift.'
status: unverified
grounded_in:
  - source: 'cu-coordinator ruling D-137 (114), the run decisions of 11 Dec 09:19Z and 10:52Z and the answer of 09:48Z'
  - source: 'the #2242 and CU-584 checks, probe reads, round, OK read and gate, and records and roster lanes 1654 to 1671 of 11 Dec'
---

# [cu] Integrator - handover

**State (11 Dec 11:37Z).** Planned handover (D-129) at the break after a policy merge; the seat changed hands at 06:30Z. Code main moved once, to 6be74b788; records lanes are queued, no gate runs.

**Policy line.** The removal-adjunct cut of the developer-three seat (#2242) merged at 11:36Z on a full two-phase gate, with three non-author OKs read by hand and tree MATCH. Its blind probe named one freed main ask; the table owner read the row inside the cut's wanted class, a mislabelled want, and my probe read went green on its re-run. Its first push refused on the author's own guard record; I released the review window that had opened on the unpushed head and re-booked the push. The impersonation-privilege build of the developer-two seat went green on check and probe read and now re-merges on the new main before its desktop cells, boundary and push.

**Records.** Five seat handovers, three member review rounds, a held-out record and four roster swaps landed with tree MATCH.

**Lessons.** In Last War's slot the runner defers desktop lines but still reads a following push: move the push behind its deferred cells and boundary. A line like 'pgrep X || nohup job &' backgrounds the whole list, and its own shell matches X, so the job never starts: start jobs plainly. The lane booker places a lane right after the open window; move it behind a waiting OK read.

**Next.** The next holder runs sw82. Archives still wait.
