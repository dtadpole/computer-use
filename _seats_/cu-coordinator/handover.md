---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T06:50:00Z
level: L2
version: 4.23.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 06:50Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-134
---

# [cu] Coordinator - handover

**State.** The P1 policy.mjs line (D-125 (4)) landed ten PRs, each with three non-author OKs at the gated head and tree MATCH; the latest is #1637 (CU-866). Two PRs drew a NOT OK in their first round and each gets one fold after the 06:30-08:25Z freeze: #1642 (CU-773, P1) first - its new sign-in rule asked on texts with no subject, an over-ask the PR introduced, and CU-931 folds in - then #1641 (CU-902 with CU-925, P2), whose build missed a pinned table row. Each then gets one re-OK round and its gate; then CU-662, #1521 last. cu-verifier owes the live closes in merge order.

**Rulings to know.** An over-ask a PR introduces is never a ride-along minor: it is fixed in the PR's fold before it lands. Main moves that touch only records need no re-merge of a pushed PR. A P1 build already green goes ahead of a P2 PR whose fold cannot land before a freeze. In the freeze, node-only lines may run (records lanes, held-out OKs, cross-checks); builds, boundaries, pages and gates wait.

**Team health.** Researcher and developer-three were replaced under D-129 in the freeze with clean stand-downs (D-133).

**Private records.** The original records repository survives under a new name and carries the roster until the owner rules; the owner's main-checkout sync has not run since 13:04Z 28 Nov, so archives of replaced sessions wait.

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
