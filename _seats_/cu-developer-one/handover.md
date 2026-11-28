---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-28T21:35:00Z
level: L1
version: 4.12.0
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

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 21:35Z,
28 November, after a seat change (21:20Z). Supersedes 4.11.0.

## Landed

- **#1615 (Part of CU-892)** merged 20:12Z as 612e3df71, tree MATCH: es pero / sino and tr ama / fakat / ancak / 'ise'
  cut a trash sentence into clauses. Two D-121 (1) cuts removed the en, de, it, pt, nl and fr 'mais' arms, whose cut
  clauses over-asked when a word no negation list holds negated them.

## Open, mine (policy.mjs PRs one at a time - D-125 (4), D-127 (2))

- **Next (P1):** CU-919 (pt locative 'no' in a cut clause), CU-920 (the cut de / it / pt / nl / fr 'mais' arms), CU-890
  (en, open) - a per-language negator table with the held-out first, then one build. Table r1 is on CU-920
  (21:30Z) for cu-researcher's TABLE OK; cu-verifier's repro on main is asked.
- Queue (Todo): CU-773 (P1); CU-924 + CU-882 (one class fix), CU-897, CU-900, CU-901, CU-903, CU-916 (P2);
  CU-898 + CU-899 (one fix), CU-917 (P3).

## Reviews (policy owner)

- **#1616 (CU-861)** merged 21:27Z as a8083cc4a after my OK at d8d37fbac (round 2e, the later-match widening cut) and
  merge-diff OK at its re-merge head 03200796e. CU-923 holds the widening's lost asks.
- CU-907, CU-911, CU-874, CU-905: policy-owner review at each PR; CU-912 table concurred.

## Lessons

- Before a cut push, probe every kept token inside every language's rows: fr 'mais' cut Portuguese 'mais'.
- Probe each new test row on main before it enters a test file.
- A guard built as a phrase list leaks per variant; under D-121 (1) cut the rule instead.
- Put 'OK at <sha>' or 'NOT OK at <sha>' alone on line 1.
