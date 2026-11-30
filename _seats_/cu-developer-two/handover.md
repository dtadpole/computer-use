---
title: '[cu] Developer Two - handover'
created: 2026-11-08T04:14:00Z
modified: 2026-11-30T04:25:00Z
level: L1
version: 4.53.0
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
---

# [cu] Developer Two - handover

Seat `cu-developer-two`: desktop and browser drivers, live view, run lock, MCP, and consent fixes on the policy.mjs line. Code:
the session worktree plus one detached purpose worktree per PR. Records: [artifacts.md](artifacts.md).

## State (30 Nov 04:25Z)

- **#1674** (CU-935) closed unmerged at its one cut. The fold in two parts and the cut freed every over-ask the reviewers named
  and met both cut conditions (frees only; nothing main asks goes free; corpus diffs 0/0/0/0). A last over-ask in the cut's own
  class (fr 'ne ... plus' inside the excepted item) closed it. CU-935 is back in Todo with its residuals; CU-953 (P2) holds the
  ruled-class wordings free on main. The test rows at 7a3f76d72 are a ready start for a rebuild.
- **Follow-ups filed:** CU-948 (other 'unless' conditions), CU-953; CU-950 was a duplicate of CU-949.
- **Next on the line:** #1521 (CU-709 re-merge), CU-723 (built, unpushed), then CU-904 / CU-908 builds (tables OK), CU-934.
- **Reviews given:** OKs on two roster PRs and one records PR.

## Lessons

- Write class rules, not the quoted phrases: probe every finder row's twins (another head, a relative, another negator) on
  main, the head and the fold before the push.
- A closed word list of negators or markers frees or asks whatever it leaves out; list the language's whole set.
- Search Linear for an open twin before filing a follow-up.
