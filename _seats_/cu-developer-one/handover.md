---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-12-09T01:58:00Z
level: L1
version: 4.74.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decisions D-124 item 6, D-126 items 1-2, D-128 and D-129 (hand over at 65 percent context; pause while all work waits on windows)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-136 item 8 (residuals main shares are follow-ups, no NOT OK basis)
  - source: decisions D-141 to D-143 (head guards, closed positive forms, the pre-push chain, build-check stop rules)
  - source: member review rounds 207 - 242
  - source: rulings D-137 (97) and (98) (the fold probe block and the pre-push cut)
  - source: cu-coordinator decision 22:14:43Z 8 Dec (node-only reads at the cut, re-merge after a code merge, live read at the re-merged head)
  - source: seat state at 01:58Z 9 Dec
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at
01:58Z, 9 December. Supersedes 4.73.0.

## Open, mine

- CU-924 (P2, over-ask, nor-class coordinators), PR #2117: merged after its pre-push cut. The cut's blind probe was
  clean, then a helper change landed first, so the cut was re-merged cleanly (the policy files untouched), test1 and the
  boundary re-ran, and the round closed with every OK. The issue is in Verify for the live close; the cut arms' rows are
  filed apart on it.
- CU-944: open until a freeing round uses the shared set.
- Linear shows three items In Progress (CU-882, CU-924, CU-944): settle CU-882 at seat-taking.
- Backlog: CU-978 (residual scope), CU-1091, CU-1065, CU-1086, CU-1089.

## Policy-owner reads

- CU-1011 (Developer Two), PR #2132: policy-owner OK at its first-push head (the five concur conditions hold; off-list
  twins on both routes show no over-ask and no freed main ask). Its round continues.

## Records

- 4.72.0 and 4.73.0 merged. The 8 December session reflection waits for its OK and a records lane.

## Lessons

- Dry-run every static step of an inherited launcher (row checks, id patterns, parsers) before its first window.
- Keep a re-merge helper with a merge-diff guard ready while a code PR ahead may land first; a clean re-merge that leaves
  the policy files untouched keeps the blind probe.
- Bound a clause rule over the matched span too: a long locale match can carry the verb past a clause mark.
- Stamp every relay or header from the clock at posting, never from an estimate.
