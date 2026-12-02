---
title: '[cu] Developer Two - handover'
created: 2026-11-08T04:14:00Z
modified: 2026-12-01T11:29:00Z
level: L1
version: 4.56.0
description: 'What a fresh [cu] Developer Two session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: cu-coordinator decision 2026-11-08 (workspace move; each seat refreshes handover.md, at most 300 words)
  - source: the repository replacement of 2026-11-08 (new main 6314c0c; old PR numbers name the private history)
  - source: cu-coordinator goal of 2026-11-12 07:05Z (live second OKs on the High table PRs, measure in any HOLD); the 15 Nov reboot that emptied /tmp
  - source: hd-coordinator goal of 2026-11-16 01:10 PST (Linear items by priority, at most two In Progress)
  - source: cu-coordinator goal of 2026-11-23 03:40Z and lane ruling D-112 / D-113 (CU-585 unit first, named reviewers)
  - source: cu-coordinator goal of 2026-11-24 17:16Z and rulings D-119 / D-120 (one fold, over-asks a PR introduces go before landing; three OKs for a High)
  - source: cu-coordinator goal of 2026-11-24 20:30Z (CU-775 + CU-776 first, then CU-772) and the 21:03Z DSH restart
  - source: cu-coordinator goal of 2026-11-25 00:30Z (#1461 to its live close, CU-772 to its merge) and the round-84 member review
  - source: cu-coordinator goal of 2026-11-25 02:28Z (cross-checks first, CU-755 to its merge, notes ready for the hand-over) and the 02:57Z ruling (no job after a released window)
  - source: cu-coordinator rulings of 2026-11-25 04:04Z (nothing new until the hand-over) and 03:54Z (signed volta image node first on PATH)
  - source: cu-coordinator decision of 2026-11-25 08:13Z (the planned seat hand-over under D-114 item 6) and the STAND-DOWN of 08:26Z
  - source: cu-coordinator decisions of 2026-11-25 12:33Z (CU-808 first, the Chrome hold) and 13:59Z (heavy-runs.md applies; the node runner is mine)
  - source: cu-coordinator decision of 2026-11-25 17:45Z (P1 and P2 build windows alternate until 22:00Z) and member review round 89
  - source: cu-coordinator goal of 2026-11-25 23:56Z (cross-checks, CU-564, then CU-709 / CU-723) and member review rounds 90 / 91
  - source: cu-coordinator goal of 2026-11-26 12:16Z (land CU-709, then CU-723 with a repro and a table OK; hand over at 70 percent context)
  - source: cu-coordinator goal of 2026-11-26 (the seat hand-over of 13:38Z), rulings D-125 and the 17:08Z hand-over trigger (65 / 70 percent), member review rounds 97 / 98
  - source: the seat succession of 26 Nov 18:43Z (D-124 (6), D-126), cu-coordinator decisions of 18:50Z (CU-843 first) and 22:01Z (CU-847), rulings D-127, member review rounds 99 / 100
  - source: the seat succession of 26 Nov 23:58Z, cu-coordinator decisions of 27 Nov 00:20Z (CU-854), 00:45Z / 01:09Z / 03:15Z (CU-855 to CU-865 triage), the 01:37Z #1559 ruling, member review rounds 101 to 103
  - source: the seat succession of 27 Nov 05:04Z (D-126), cu-integrator rulings of 27 Nov 04:50Z (#1565 re-merge, boundary, merge-diff re-OKs) and the 05:06Z drop of the 4.46 records window
  - source: cu-coordinator rulings of 27 Nov (D-128 pauses, D-129 replacement before a must-act window), member review rounds 105 to 109, and the planned hand-over at about 18:45Z
  - source: the seat succession of 27 Nov 18:44Z, cu-coordinator rulings of 27-28 Nov (#1591 D-121 (1) cut, CU-896 rides CU-873, policy.mjs line), member review rounds 110 to 113, the 19:21-23:00Z disk-full stall and the planned hand-over at about 06:00Z 28 Nov
  - source: the seat succession of 28 Nov 06:10Z, the repository cut-over of 28 Nov 18:39Z (records to the github-era bank), D-133, member review rounds 114 to 123, and the D-129 seat succession of 29 Nov 00:36Z (CU-902 with CU-925 next)
  - source: the D-129 seat succession of 29 Nov 11:46Z (#1641 merged), cu-coordinator rulings of 29 Nov 11:54Z (CU-906 with the CU-889 / CU-899 rows, one PR), 13:01Z / 16:47Z (line order), member review rounds 129 to 131, and the planned hand-over after the #1663 re-merge
  - source: the D-129 seat succession of 29 Nov 18:18Z, cu-coordinator rulings of 29 Nov 18:22Z (#1663 one fold), 20:17Z / 20:24Z (#1668 cut; #1663 fold amended before its push), 21:38Z (#1674 pre-review fix), 21:44Z (#1663 one cut), member review rounds 132 and 133
  - source: the D-129 seat succession of 30 Nov 00:14Z, cu-coordinator rulings of 30 Nov 00:03Z / 00:20Z / 00:34Z (#1674 one fold), 02:06Z (its second part, D-135 (34)), 03:15Z (residuals as a follow-up), 03:20Z / 03:37Z (the one cut) and 04:21Z (#1674 closes at its cut), member review rounds 135 and 136
  - source: the D-129 seat succession of 30 Nov 04:35Z, cu-coordinator rulings of 30 Nov 10:22Z (CU-723 table r2a before the first push), 14:53Z (#1521 D-122 (2) cut) and member review rounds 137 to 143
  - source: the D-129 seat succession of 1 Dec 02:44Z, the policy owner's zone-bound OK of 1 Dec 05:43Z (CU-973), ruling D-137 (9) (records PR bodies name no CU id) and member review rounds 148 to 152
---

# [cu] Developer Two - handover

Seat `cu-developer-two`: desktop and browser drivers, live view, run lock, MCP, and consent fixes on the policy.mjs line. Code:
the session worktree plus one detached purpose worktree per PR. Records: [artifacts.md](artifacts.md).

## State (1 Dec 11:29Z)

- **#1718** (CU-935, the rebuild of closed #1674) merged as ecf1475d7 at its second part: an en / fr / it exceptive tail after a
  negated delete asks when its excepted item is Trash content. In Verify; CU-953 is its residual.
- **#1730** (CU-972) merged as c8da5b591: a typed-confirm entry that is itself the instruction frees a zone sentence that points
  elsewhere, as beside a zone instruction. In Verify.
- **#1737** (CU-973) merged as 5b82acec0: zone sentences are read up to 300 characters in policy and the Chrome driver (entries
  stay at 80, the policy owner's spec), and 'itself' keeps the link to another object. In Verify.
- **#1699** (CU-723) in Verify. Nothing In Progress.
- **Backlog:** CU-953 (P2), CU-954, CU-960, CU-966, CU-904 / CU-908 (tables OK).
- **Records:** 4.55.0 (#1727) landed with its 02:40Z text - an amend before the push did not stage the file; this version
  supersedes it.

## Lessons

- Give every form a TABLE CHANGE names its own row before test1; keep table bodies at 2.5 KB or less.
- Stage before an amend, and read git show --stat after every commit.
- A length bound is a spec: find its owner before a table proposes moving it.
- Launcher filters carry no month; DONE and RESULT lines carry the full signature line.
