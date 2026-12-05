---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-04T23:53:00Z
level: L1
version: 4.46.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-75 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 23:53Z 4 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 23:53Z,
4 December. Supersedes 4.45.0 (open, with its OK; it rides in this branch).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t, D-137 (72)) is unpushed.
  At 407736629: test1 + D-114 and the integrator check green, boundary 6/6. The unseen probe then blocked on one row,
  which the table owner ruled an ask (D-137 (75)). The probe also found that one-syllable -(y)An conjuncts ('yer alan')
  end the chain. That fix is committed at 2a8a5ae62, with twin rows; its build check is booked. Next: test1 + D-114, the
  check, then a fresh unseen set built on listed item nouns, read per class before the push window, then push and ONE
  re-OK round.
- Filed apart: the Turkish numeral 'bin' opens the trash gate as the English noun. Rows whose head noun is off the
  item list went to the content-noun issue.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1002 cut: OK at its cut head 1d0de5761 (it frees only my finder row; nothing main asks goes free).
- CU-1064: read the fold head when it is booked (r1c concurred).

## Lessons

- Every run launcher refuses unless HEAD equals the booked sha (D-137 (74)). An amend on a detached HEAD once left the
  branch behind.
- A generated probe set must carry the class trigger in every row (a removal participle, an item noun, a pending verb),
  or it proves nothing. Size output caps to the row file.
