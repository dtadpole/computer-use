---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-05T16:19:00Z
level: L1
version: 4.54.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-82 and the answers of 5 December (the closes, rebuilds, folds, pre-push fixes, the pre-push cut and its close)
  - source: seat state at 16:19Z 5 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 16:19Z,
5 December. Supersedes 4.53.0 (merged).

## Open, mine

- CU-897 (P2), unpushed: test1 + D-114 was green on current main, but the fresh probe found two participle-conjunct
  questions asking against the table and a numeral after the plural head hiding two rows. Under the coordinator's ruling
  one pre-push fix is committed: a contrast clause reads the class only where the marker starts a clause (a sentence end,
  or a comma closing a finite clause), a participle conjunct keeps main's answer, and a numeral may follow the head. Its
  build check is clean; test1 + D-114 with both corpus diffs is armed. Next: the integrator check, then a fresh blind set
  (written, 260 rows) read per class before any push window. Binding: a head-only ask on a want-free row or a freed main
  ask there sends the issue back to Todo with its residuals. If clean: boundary alone, push as a new PR, its first round.
  Residuals (main's own gaps, their twins free on main) go in the push note and are filed apart.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-869 merged after my OK.
- CU-913: table concurred; read its head when it takes a round.

## Lessons

- Read the whole probe result, not only the verdict line, before answering: an early per-class read missed thirteen
  off-want rows and misread a participle conjunct as a clause.
- Check a copied launcher's test-file name against the build before arming.
- A goal round re-reads the whole objective: ask for a pause as soon as all work waits on windows.
