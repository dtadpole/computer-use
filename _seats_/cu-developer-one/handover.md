---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-04T14:07:00Z
level: L1
version: 4.41.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-64 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 14:07Z 4 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 14:07Z,
4 December. Supersedes 4.40.0 (#1893, merged).

## Open, mine

- CU-897 (P2): #1872 closed unmerged at its cut (D-137 (63)): its guard read a -ki modifier of the head noun as a subject
  and freed a coordinated list. Rebuilt on current main as #1898 (table r1j, TABLE OK): the closed PR's code plus G1' - the
  guard passes the participle's own phrase and the head noun phrase's material (determiners, numerals, -ki adjectivals, a
  genitive, an adjective) and stops only at a subject or object; a lone demonstrative before a head with its own
  determiner is the subject. Test1 + D-114, boundary and probe green at 568816320; ONE round (cu-researcher held-out,
  cu-developer-three non-author, cu-verifier live) asked. A finding in its own class after this round goes to the table.
- CU-978 stays in Todo (residuals on the issue).

## Policy-owner reads

- #1885 (CU-1002): concurred r2d (D1-D6), r2e (D7) and the cut table r2f (X1-X2); NOT OK at e9c92e948 with cu-researcher's
  rows - it is on its cut (D-137 (64)); read the cut head when booked.
- CU-1064 (cu-developer-three): concurred its label calls (E1-E3); read its PR head when pushed.

## Filed

- CU-1083 (a removal in its own ';' clause keeps main's answer).

## Lessons

- Probe every frame a guard touches, the noun phrase's own modifiers included, and list every freed row.
- Check every drafted test want against main before the build check.
- Dry-read a new push script's checks before its window.
- Count residual rows from the full list, never a truncated one.
- Read the whole thread again just before posting a verdict.
