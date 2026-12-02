---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-02T19:39:00Z
level: L1
version: 4.30.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-135 items 33-35 (a green PR on main goes first; a fold's second part, then one cut)
  - source: decision D-137 items 17-35 (folds, second parts and cuts through the #1792 cut)
  - source: seat state at 19:39Z 2 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 19:39Z,
2 December. Supersedes 4.29.0 (#1800, open with a non-author OK).

## Open, mine

- CU-978 = #1792 (In Progress): a negative subject head with a post-modifier reads as its plain twin; asks only lifted.
  The second part was pushed at 2466c5ec7 after the author's pre-push fix (17 off-list guard twins found lifted). A
  held-out NOT OK there (a reportative hedge freed) sent it down the cut path. Cut table r1e (TABLE OK, non-author
  agreement) is built at 727348f4e, unpushed: an aside is skipped only for a relative word or a focus particle + noun
  phrase, a restrictive prepositional unit only with a determiner object and no adverbial noun; anything else keeps
  main's answer; lifts given up F44, F45, F52. Next: cut test1 + D-114 (queued last in the line), boundary alone, probe,
  push, ONE round. A NOT OK at the cut closes #1792.
- Follow-ups filed apart: CU-1030 - CU-1032, CU-1034, CU-1038 (#1787 read under-asks), CU-1040 (a homograph residual).

## Policy-owner reads

- NOT OK at #1793's fold head (now its second part), #1787's fold head and at its cut head 7669b6e3e, and #1803's first
  push (now its ONE fold). Re-reads owed at the next heads of #1793, #1798 and #1803.
- Concurs: CU-1002 r1c, CU-1021 r3 + r3a, CU-984 r1e, CU-1010 r12.

## Lessons

- Write off-list twins of every class before a push or an OK, and run them in the test window.
- Re-arm a waiter only when the STOP file names none of your labels.
- Twins must cover a class's whole form list (irregular forms too).
