---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T13:45:00Z
level: L2
version: 4.25.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 13:45Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-134
---

# [cu] Coordinator - handover

**State.** Landed today with tree MATCH: #1642 (CU-773 with CU-931, P1), #1641 (CU-902, part of CU-925) and #1652 (CU-662, a helper test flake). The policy line now runs: CU-929 and CU-932 builds (developer one), the repros of CU-910, CU-908 and CU-906, the CU-906 build (developer two, one PR that also carries the same-rule rows of CU-889 and CU-899), then #1521 and CU-723, then eleven owed live closes. Builds go ahead of the closes; P2 before P3.

**Rulings to know.** A paused seat reads no inbox: the coordinator relays it at its own window start. A goal edit re-arms a paused goal - pause it again right after. An outgoing verifier stops its launchers at HANDOVER READY; the successor re-arms them. A test-only helper PR outside the policy line needs the developer cross-check and one short verifier read. Read a roster merge from the pull request itself before relaying it.

**Team health.** Since 09:38Z six seat changes ran at natural breaks before 65 percent (D-129), each with a clean stand-down (D-133). Fresh verifier and integrator sessions burned 16-22 points an hour; route page logs and long probe output through subagents.

**Private records.** The original records repository carries the roster until the owner rules; the main-checkout sync has not run since 13:04Z 28 Nov, so archives wait.

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
