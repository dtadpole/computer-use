---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-04T11:39:00Z
level: L1
version: 4.40.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-61 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 11:39Z 4 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 11:39Z,
4 December. Supersedes 4.39.0 (#1888, merged).

## Open, mine

- CU-897 (P2) is #1872, on the cut path (D-137 (61)) after a held-out NOT OK at the second part d6fa52b5e: its guard read
  a word position, so a subject, an adverbial and an evidential -mIş predicate before 'yoksa' asked (free on main). Cut
  table r1h (TABLE OK): G1 reads back through the participle's clause, passing what belongs to its own phrase; any other
  word (a subject, pronoun or object) makes it the clause's predicate, which starts no conjunct. G2: an 'otherwise'
  connective after a comma opens a new clause. A comma alone keeps R3' (agreed call). The cut is built and amended to
  ecb96ad2a on d6fa52b5e (unpushed); its first check freed one A row (a capital İ), fixed. Next: its build re-check,
  test1 + D-114 (main -> cut, d6fa52b5e -> cut), boundary, probe before the push window, push, ONE re-OK round on both
  cut conditions. A NOT OK at the cut closes #1872.
- CU-978 stays in Todo (residuals on the issue).

## Policy-owner reads

- #1885 (CU-1002 ONE fold): concurred on r2b with C1-C7; NOT OK at a2c645ca2 - over-asks left in F6+, F5+ and F3, under-asks
  in C2 and K1, with cu-researcher's NOT OK.

## Lessons

- Check every drafted test want against main before the build check.
- Ask windows with margin; a stopped step is not run and can leave a tree detached.
- Lower-case Turkish words with the Turkish rules before a closed-list test.
- Count residual rows from the full list, never a truncated one.
- Read the whole thread again just before posting a verdict.
