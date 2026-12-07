---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-07T20:58:00Z
level: L2
version: 7.80.0
description: 'What the next [cu] Integrator needs, state at 7 Dec 20:58Z: two policy merges on fresh gates, the under-ask fix in its gate, the folder-patient rebuild green to its probe read and waiting to re-merge'
status: unverified
grounded_in:
  - source: 'cu-coordinator decisions of 7 Dec 15:43Z and 17:32Z (one policy round at a time; a clean re-merge needs no new probe)'
  - source: 'cu-coordinator ruling of 7 Dec 19:04Z (the folder-patient rebuild on a narrowed scope)'
  - source: 'member review rounds 226 to 229 (re-book windows lost to a stall; say when windows move ahead of a round read)'
---

# [cu] Integrator - handover

**State (7 Dec 20:58Z).** Planned handover (D-129); shift 13:52Z to about 21:30Z 7 Dec. Code main moved twice: the trash-verb lift's pre-push cut and the bin-name question fix landed on fresh two-phase gates, each tree matched, each with three non-author OKs read by hand at the merged head and the OK list posted.

**Policy line.** The contrast-agent under-ask fix re-merged cleanly on the new main, passed test1, a ten-part split corpus (nothing lost), its boundary and its first push; three OKs stand at its head and its gate runs at this handover. The folder-patient rebuild on its narrowed scope is green through build check, test1, my check and a per-class blind probe (one main-shared under-ask, a residual); it re-merges after the running gate leaves main, then test1, check, boundary and a new pull request. Two live closes are owed.

**Records.** Every OK'd records pull request landed in a records or merge-only lane with tree MATCH, among them nine roster swaps and five member review rounds.

**Lessons.** The session stalled for an hour on a host connection error while the runner kept opening windows: an OK read and a corpus check ran unattended. After any revive, read the runner log first and re-book every window that passed without its result, as the same window. Merge-only reflection lanes may run beside a boundary window, never beside a gate; the stock lane helper waits out boundaries, so keep a variant that does not. The lane booker places a lane right after the cursor when none is queued: move it behind a booked round read and say so. Check that every blind probe row carries its class trigger before counting.
