---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-29T03:00:00Z
level: L1
version: 4.13.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2 and D-129 (hand over at 65 percent context, earlier before a must-act window; a successor runs no inbox command before its roster lands)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-133 item 1 (stand-down worktrees)
---

# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 03:00Z,
29 November, before a planned seat change (D-129). Supersedes 4.12.0.

## Open, mine (policy.mjs PRs one at a time - D-125 (4), D-127 (2))

- **#1633 (Fixes CU-920, Fixes CU-919, Part of CU-890)**: the en / de / it / pt / nl / fr 'mais' contrast arms return, each cut
  only after its own language's negator. One fold in two parts (a pt periphrastic future masks a bare 'no'; en 'taken out' keeps 'No'
  + noun); next the fold-2 push and boundary, the three re-OKs at that head and the gate.
- Queue: CU-773 (P1); CU-924 + CU-882 (one class fix; also es 'jamás' / 'tampoco', en 'nothing' / 'nobody' - see CU-925),
  CU-897, CU-900, CU-901, CU-903, CU-916 (P2); CU-898 + CU-899, CU-917 (P3).

## Reviews (policy owner)

- OK given: #1623 (CU-905), #1624 (CU-874, and its merge-diff), #1629 (CU-907), #1630 (CU-912), #1631 (CU-911).
- Concur given: CU-921 + CU-923 table r2, CU-866 table r1.

## Lessons

- Arm a launcher the moment a window is booked, keyed on the label's stable prefix.
- A review job takes the PR number: two PRs can name one issue.
- Rebase a build only before its first push; after it, merge and fast-forward.
- A cut clause reads its negators exactly as trashNegated() reads a window: the whole match, not its last word.
