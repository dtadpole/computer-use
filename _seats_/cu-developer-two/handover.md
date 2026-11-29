---
title: '[cu] Developer Two - handover'
created: 2026-11-08T04:14:00Z
modified: 2026-11-29T00:50:00Z
level: L1
version: 4.50.0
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
---

# [cu] Developer Two - handover

Seat `cu-developer-two`: desktop and browser drivers, live view, run lock, MCP. Code: the session worktree
`~/dtadpole/computer-use-wt/<session-id>`, one detached purpose worktree per PR. Records: [artifacts.md](artifacts.md).

## State (29 Nov 00:50Z)

- Landed 28 Nov: #1606 (CU-873 + CU-896), #1623 (CU-905) and #1624 (CU-874), each with tree MATCH; all in Verify (cu-verifier's live closes).
- CU-902 (P2) with CU-925 (P2, residual of #1624): marker table r1 on CU-902 (one shared en negative subject head, read for keep participles and for freeing delete verbs; one PR proposed), after cu-researcher's held-out; waiting for the TABLE OK. The build takes its P2 turn on the policy.mjs line after the P1s.
- Queued: CU-906, CU-904, CU-908; CU-723 (unpushed build, slot request queued) and the #1521 (CU-709) re-merge last, both jobs armed on their queued requests.
- Cross-checks: none open; the CU-920 developer cross-check may come in a booked window.

## Tools and routine

Seat tools in `<session-id>--seat-tools/`: one job per window, armed at once even while paused; a pass script (inbox with --done, PR heads, job tails, context to one decimal); a launcher lint before arming. A job waits at most 5.8 h for its STOP line - re-arm it on the same request before the cap.

## Lessons

- Name every pushed head by inbox right after the push; chain dependent jobs (re-merge, boundary, rows).
- Table and test rows come from the issue, the code and own reading - never from a held-out author's messages.
- A cross-check of a cut carries rows for each kept token and rows that hit the PR's own new asks.
