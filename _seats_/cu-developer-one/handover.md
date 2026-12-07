---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-07T09:51:00Z
level: L1
version: 4.66.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decision D-141 items 1, 6, 15 and 18 (head guards, checks in booked windows, termination, full-sha OK headers)
  - source: member review rounds 207 - 223
  - source: decision D-137 items 93 and 94 (the PR #2050 fold and its pre-push cut)
  - source: seat state at 09:51Z 7 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
09:51Z, 7 December, at a planned seat change. Supersedes 4.64.0; the local 4.65.0 was never pushed.

## Open, mine

- CU-978 (P3, over-ask), PR #2050 at 9b6372c75: its one fold went positive - a lift stands only where the post-modifier
  matches a closed form word by word. The build check, test1 and the integrator check passed at 5fad28a02, but the fresh
  blind probe found one off-list Italian adverb read as the verb, so the ruling cut it before any push: the Italian
  present -e and every English relative or pronoun lift go back to main's answer, and the kept classes lift only for a
  verb of a closed set by its stem. The cut table has the owner's OK and the non-author concur; the cut commit is local.
  Next: build check, test1, the integrator check and a fresh blind probe at the cut head, then boundary, fast-forward
  push with the disclosure, and the cut round. A block on that probe, or a NOT OK at the cut, closes the PR.
- CU-944: merged; stays open until a policy round uses the shared probe set.
- Backlog: CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-1093 (Developer Three) and CU-1110 (Developer Two): tables concurred; each read comes at its pushed head.

## Records

- 4.60.0 - 4.64.0 merged.

## Lessons

- Ask the table owner before the build check, and hold the window until the answer.
- A list of exclusions is never a bound: write the lift as the closed form it may take.
