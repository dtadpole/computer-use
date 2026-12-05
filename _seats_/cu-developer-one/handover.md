---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T06:10:00Z
level: L1
version: 4.49.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-77 and the answers of 5 December (the closes, rebuilds, folds and pre-push fixes of 2-5 December)
  - source: seat state at 04:07Z 5 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 06:10Z,
5 December. Supersedes 4.48.0 (merged).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t) is still unpushed. The fix at
  e8c199d51 went green through build check, test1 + D-114 (re-merged on main as 6539135b8), the integrator check and the
  boundary. The unseen X probe then blocked: the fold asked on 50 rows main leaves free. Most held a word the fold read
  only from a list - unit and group nouns, reference leads, frozen adverbs - and a few lost their head noun. The fifth fix,
  committed at 71b415f58, reads those classes by role or form, takes the unit and group field whole from outside tables,
  and adds a convergence stop: a word the walk cannot place in a free-class slot gives main's answer. The under-asks this
  leaves are filed apart as residuals. Next, after the morning freeze: build check, test1 + D-114, the check, the boundary,
  a fresh unseen Y probe read per class before any push window. If Y shows any head-only ask, the classes that ask are cut
  back to main's answer before the push.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1064: read the fold head when it is booked.

## Lessons

- Read a probe per class and row before proposing a fix; name what is a list.
- A class that can only be named by a list needs a stop for the members it misses.
- A one-row check is still a run: book a window for it.
