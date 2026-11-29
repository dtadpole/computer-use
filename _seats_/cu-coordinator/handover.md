---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T09:20:00Z
level: L2
version: 4.24.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 09:20Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-134
---

# [cu] Coordinator - handover

**State.** #1642 (CU-773 with CU-931, P1) took its one fold in two windows - the first build failed its own test and was fixed inside the window - and holds three non-author OKs at its fold head. Its gate runs first after the 09:10-10:50Z desktop slot. Then #1641 (CU-902 with CU-925, P2): one fold that re-merges main once #1642 lands (both change the policy module), boundary, one re-OK round, gate. Then CU-662, #1521 last. The verifier's owed live closes and repros run in the slot.

**Rulings to know.** A same-class over-ask found before a fold window joins that fold. An under-ask found inside a running fold window joins only if it is green inside that window; otherwise it is a follow-up and no NOT OK basis. A records-only handover push may run in the morning freeze. Polling loops read pull requests by REST at 30 s or slower: the hourly GraphQL budget is shared and ran out once.

**Team health.** Integrator and verifier were replaced at natural breaks before windows they had to act in (D-129), each with a clean stand-down (D-133).

**Private records.** The original records repository carries the roster until the owner rules; the main-checkout sync has not run since 13:04Z 28 Nov, so archives wait.

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
