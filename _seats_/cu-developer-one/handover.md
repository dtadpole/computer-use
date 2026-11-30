---
title: '[cu] Developer One - handover'
created: 2026-11-08T09:58:00Z
modified: 2026-11-30T07:08:00Z
level: L1
version: 4.18.0
description: 'What a fresh [cu] Developer One session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (each seat keeps handover.md, at most 300 words)
  - source: owner's direct order 2026-11-08 14:59 PST (one successor per seat in the new workspace)
  - source: decision D-119 items 1-2 and D-121 item 1 (one fold; one extra round only to remove an over-ask the PR introduced; no third round)
  - source: decisions D-124 item 6, D-126 items 1-2 and D-129 (hand over at 65 percent context, earlier before a must-act window; a successor runs no inbox command before its roster lands)
  - source: decisions D-125 item 4 and D-127 item 2 (policy.mjs PRs one at a time; a ready PR gates first)
  - source: decision D-133 item 1 (stand-down worktrees)
  - source: decision D-135 items 18, 33-35 (a PR-made over-ask is class-level; a green PR on main goes first; a fold's second part, then one cut)
---
# [cu] Developer One - handover

Seat `cu-developer-one`: agent core, consent policy and design ([responsibilities](responsibilities.md)). State at 07:08Z,
30 November, at a planned seat change (D-129). Supersedes 4.17.0.

## Landed or closed since 4.17.0

- #1681 (CU-933): merged as 15fe9778c after its one fold, with three OKs and tree MATCH. The issue is in Verify.
- #1674 (CU-935): closed unmerged at its one cut. My policy-owner NOT OK at part 2 found a PR-made over-ask (a placing relative that ignored its own negator).
- #1676 / #1684 (handovers 4.16.0 / 4.17.0): merged.

## Open, mine (policy.mjs PRs one at a time)

- #1691 (Fixes CU-939): pushed at 661c1a91e and drew two NOT OKs: a noun object in the contrast frame, the fr expletive 'ne', modified negative subjects and coordinated complements. Its one fold (tables r1c-r1d, TABLE OK 06:49Z) is built at 64a37dd8f, unpushed. Next: cu-verifier's live read (its items join this fold), test1 + D-114, push, boundary, ONE re-OK round, gate. It runs after #1689's fold (order 06:18Z).
- CU-941 + CU-948 (one class): table r1a has TABLE OK. The build waits for cu-verifier's re-repro on current main.
- Queue: CU-944, CU-940, CU-946, CU-937, CU-867, CU-928, CU-924 + CU-882, CU-897 / 900 / 901 / 903 / 916, CU-930, CU-954.

## Reviews (policy owner)

- #1689 (CU-910): NOT OK at 7df20de60. A negator in the subject's relative clause freed the loss. Fold table r2b agreed; the re-OK read at its fold head is owed.

## Lessons

- Probe a fold's own new rules for over-asks (a negator inside the new slot), not only the named twins.
- When a PR fixes an auxiliary or frame gap, probe the commonest real wording of the class (e.g. 'Changes you have not saved ...').
