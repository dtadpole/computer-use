---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-03T15:26:00Z
level: L1
version: 4.34.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-46 (the closes and rebuilds of 2-3 December)
  - source: seat state at 11:56Z 3 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 15:26Z,
3 December. Supersedes 4.33.0 (#1843).

## Open, mine

- CU-978 (In Progress): #1841, the rebuild. Its first push drew three round-1 NOT OKs (hedges and exceptives read as lists); its
  ONE fold (table r3c: reportative and estimate hedges by sense in the subject, a hedge beside the removal's sentence, exceptives by
  sense) was pushed at e8b523e86, then my probe found an in-class miss and the fold took a SECOND PART (table r3e: the hedge verb's
  complement read after any material between). Green at 336769045 on main 36397a2d9 (suites 80/80, 676 rows, no head-only ask,
  reclass 0); boundary green, the probe read before the push (no head-only ask), pushed at 336769045 with a push note. Next: the ONE re-OK round, OK read, gate. A class found now takes the cut path.
- Follow-ups filed apart: CU-1030 - CU-1032, CU-1034, CU-1038, CU-1040, CU-1047, CU-1051, CU-1052, CU-1057, CU-1059.

## Policy-owner reads

- #1845 (CU-1010 rebuild): NOT OK at its first push (two END over-asks), joined to its ONE fold; concurs on r17 (call-8 condition,
  r17a) and r18. The read at its fold head is owed.
- #1847 (CU-895): OK at cb526fb12.

## Lessons

- Read the probe before the push window; arm the push after it; post a push note.
- Measure fresh keep-ask twins on main before they count.
- Build in a second worktree while a job holds the first.
