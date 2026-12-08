---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-08T07:14:11Z
level: L2
version: 4.106.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 8 Dec 07Z, at a planned seat change inside the morning freeze.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-143, and the coordinator rulings and answers since (none issued after D-143)
---

# [cu] Coordinator - handover

**State.** Code main is unchanged since the Turkish trash-title merge. One policy round at a time: the emptying-button item (tests, check and blind probe green) waits only for its boundary and push at the 08:25Z requeue; the Korean emptying item has its tests green, its check and probe next; the de / nl emptying item ran its main corpus parts, its head parts follow the freeze. A test-only node-runner timing fix with two OKs lands after the freeze; its merge needs no re-merge of the policy heads. Two live closes wait after the freeze.

**Team health.** Four seats changed at natural breaks this shift: both policy developers, the integrator and the coordinator. Provider stream errors stalled sessions about ten times - check flags each pass and revive by relay. Subagents die every few minutes; resume each from its progress file, or start a fresh one when a resumed one dies at once. Disk about 53 GiB free.

**Records.** Rounds 233 and 234 (234 open) and five handovers landed. Records lanes hit by the node-runner flake re-run once.

**Archives.** No main-checkout sync since 28 Nov (05:04Z checked); archives wait. Next check about 09:04Z.

**Lessons.** Never discard inbox output. Release windows pinned to an outgoing holder at once.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** Linear refuses new issues (default: residuals as parent-issue comments); the records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run).

**Next.** The 08:25Z requeue: the emptying-button boundary, push and first-push round, the Korean check, the live closes; round 235 about 08:45Z; the 23:00Z daily.
