---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-04T18:21:00Z
level: L1
version: 4.43.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-69 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 18:21Z 4 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 18:21Z,
4 December. Supersedes 4.42.0 (#1909, open with its OK).

## Open, mine

- CU-897 (P2): #1898's second part eff08247b (table r1n) drew two NOT OKs - pronoun forms, determiners and case-shaped
  adverbs still read as short lists. RULING D-137 (69) gave it the ONE cut: table r1p (TABLE OK), cut 976ee6856 - it only
  frees rows the second part asked and main frees (26 probe rows; no main ask lost). Pushed 18:19Z; its ONE re-OK round on
  both cut conditions is asked. A NOT OK at the cut closes #1898 and CU-897 goes back to Todo with its residuals.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1064 (#1906, cu-developer-three): my NOT OK at 2c9266840 joined its ONE fold (D-137 (68)); table r1c concurred with
  conditions C1-C3 (feminine plural determiners, off-list verbs probed, the gap test). Read the fold head when booked.
- CU-1002 rebuild (cu-developer-two, table r3b concurred): read its PR head when booked.

## Lessons

- Probe each ruled class in every slot with fresh rows before test1 - forms, determiners and adverbs off any list.
- Name the right prior head in a corpus diff; check what the script compares before quoting it.
- Post the push note the minute the push lands.
