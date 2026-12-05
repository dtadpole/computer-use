---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T04:07:00Z
level: L1
version: 4.48.0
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

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 04:07Z,
5 December. Supersedes 4.47.0 (merged).

## Open, mine

- CU-897 (P2, In Progress): the ONE fold of the new PR (first push 7feddb65a, table r1t, D-137 (72)) is still unpushed.
  The D-137 (77) fix failed its build check on one test row of its own. The row never reached the walk, because a
  possessed head noun is no trash item noun. The amend at 27864cd01 fixed the row and went green through build check,
  test1 + D-114, the integrator check and the boundary. The unseen W probe then blocked on 16 rows the fold made ask. Most
  were led by a reference expression ('sözü geçen', 'bahse konu') the lead class did not read. The rest were SI-prefixed
  units, reduplication and equatives of amount right before the head. The table owner put these inside r1t with bounds:
  mention nouns only, amounts not likeness. The fix is committed at e8c199d51 with 61 test rows; nothing is run. Next: build
  check, test1 + D-114, the check, a fresh unseen X set read per class before the push window, push, ONE re-OK round.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1064: read the fold head when it is booked (r1c concurred); its own probe blocked first.

## Lessons

- A class's test rows must reach the walk: use bare item nouns.
- Records PR bodies carry no session id.
- A one-row check is still a run: book a window for it.
