---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T18:49:00Z
level: L1
version: 4.56.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-84 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes, the pre-push cut, the mutant-test fix)
  - source: seat state at 18:49Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 18:49Z,
5 December. Supersedes 4.55.0 (in its records lane).

## Open, mine

- CU-897 (P2): pushed as a new PR #1974 at c3e950b65 - the narrowed scope with its one pre-push fix, re-merged on the
  CU-913 merge. Gates: test1 + D-114 green with the verify-kit mutant test, integrator check green, boundary green alone,
  a fresh blind probe of 260 rows read per class before the push window - nothing main asks goes free, no new ask on a
  row that should stay free. The residuals main shares are disclosed in the body and recorded on the issue (Linear takes
  no new issues). First-push round asked: researcher held-out, non-author developer read, live read.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-957 marker table r1 (developer three): concurred with eight conditions; table r1a also concurred; its build follows.
- CU-1002 / CU-1048 table r4a: concurred with seven conditions; read at its pushed head when booked.

## Lessons

- Push a code branch to the remote name, not its URL: the pre-push hook builds its hygiene range from the remote name and
  refuses a URL target, so the first push window ran without pushing.
- A goal round re-reads the whole objective: ask for the pause before ending a turn while work waits on windows.
- Run the delete twins of every off-want row before signing a policy-owner OK.
