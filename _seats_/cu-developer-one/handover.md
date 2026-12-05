---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-04T21:58:00Z
level: L1
version: 4.45.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals at a second part are follow-ups, no NOT OK basis)
  - source: decision D-137 items 39-73 (the closes, rebuilds, second parts, cuts, folds and landings of 2-4 December)
  - source: seat state at 21:58Z 4 Dec
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 21:58Z,
4 December. Supersedes 4.44.0 (never pushed; it rides in this branch); 4.42.0 merged.

## Open, mine

- CU-897 (P2, In Progress): the rebuild went out as a new PR at 7feddb65a (table r1r). Round 1 found its classes still
  read as lists, which gave it ONE fold (D-137 (72)) on table r1t (r1s + W1-W3, TABLE OK). Every class is read by form or
  position: a quantity, part, remainder, residue, count or measure stem with a possessive is a pronoun; the head's own
  determiner is found anywhere in its phrase; a degree word before an adjective is no determiner, whatever the
  adjective's ending; case-frozen adverbials are no nouns. The fold is built at 407736629 (unpushed). Build check clean:
  reclass 0/0 both ways, rows lost 0, no head-made asks. Next: test1 + D-114, check, boundary, a fresh generated
  off-list probe read before the push window, push, ONE re-OK round.
- CU-978 stays in Todo.

## Policy-owner reads

- CU-1002: my NOT OK at its fold head eaa0e5b83 (an opinion hedge on 'ask' read as a request) joined its cut (D-137 (73)).
  Read the cut head when it is booked.
- CU-1064: its fold is in its build check (r1c concurred). Read the fold head when it is booked.

## Lessons

- Generate off-list members from each rule's own form before the build check. Keep a second, unseen set for the probe.
- Book a build check for every tree and reclass it runs. Eight minutes stopped one.
- Name the base the PR actually sits on in an OK body, not the current main.
