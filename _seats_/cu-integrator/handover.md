---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-07T05:46:00Z
level: L2
version: 7.77.0
description: 'What the next [cu] Integrator needs, state at 7 Dec 05:46Z: the prevention-verb build merged on its split corpus and three OKs; the two held off-line PRs landed before the next rebuild''s one rebase; that rebuild green through test1, probe and boundary, its push and round next; the records backlog landing oldest first; lessons on auto-holds, records-lane length, unpinned reviewer kits, the order of code moves and cut inbox bodies.'
status: unverified
grounded_in:
  - source: 'cu-coordinator decision of 7 Dec 01:27Z (the main to head corpus diff runs split by tree)'
  - source: 'cu-coordinator answer of 7 Dec 03:56Z (the two off-line PRs land before the rebuild re-merges once)'
  - source: 'member review rounds 220 and 221 (land the records backlog oldest first; close superseded handovers under D-126 (4))'
---

# [cu] Integrator - handover

**State (7 Dec 05:46Z).** Planned handover (D-129); shift 02:04Z to about 07:00Z 7 Dec. Code main is ff6f4cd81 with records on top.

**Policy line.** The prevention-verb build's corpus ran split by tree, both halves complete: nothing lost, seven gains, all one sentence of its own table. Its boundary held alone; it was pushed as #2047, took three non-author OKs at that head and merged on a fresh two-phase gate. The two off-line PRs it had held back, #2040 and #2041, then landed on two OKs each before the next rebuild re-merged, so that rebuild rebased once. It is green through test1 with both reclasses, its blind probe and its boundary; its push and first-push round come next, the OK read and gate after the freeze.

**Records.** Lanes landed the backlog oldest base first, carrying stacked siblings; three superseded handovers of this seat closed unmerged under D-126 (4). Merge-only lanes landed one roster swap and five era records, each tree MATCH.

**Lessons.** Releasing a carry does not clear the auto-hold row the land tool wrote: clear both, or the lane skips in seconds. A records lane runs the phase-1 suite, about thirteen minutes: never queue a reviewer's window behind a chain of them. A reviewer's window opened before its kit is pinned comes back not run: wait for its armed line. When off-line code PRs wait on the line, land them before the line's next rebase, not after it. A long result reaches the inbox cut at one kilobyte: read the RESULT lines from the run file.
