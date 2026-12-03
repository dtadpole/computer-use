---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-03T12:07:00Z
level: L2
version: 4.59.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 3 Dec about 12:10Z, at a planned seat change.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-138; the (38) addendum and rulings (39)-(47) for the next
---
# [cu] Coordinator - handover

**State.** #1825 merged at 11:34Z after one clean round; main code moved. Developer-one's rebuild went green on that main and was pushed as #1841; its first held-out read found two in-class under-asks, no over-ask, so it takes its one fold (D-137 (47)). Developer-three's rebuild tests on the same main now; the first green of it and the #1841 fold takes the next policy round, the other re-merges. Developer-two starts its P2 under-ask with a table and a repro first. The owed live closes run under the new verifier's prefix, one after each records lane.

**Lessons.** Save each HANDOVER READY verbatim and fill the kit from it. Patch the remaining ready kits right after each roster merge, before the next READY. Read STOP lines one by one; a batch read delayed one resume. A replaced integrator gives no OK on its successor's roster PR - ask a developer.

**Team health.** Every member seat changed between 10:20Z and 12:05Z under D-129, each at a natural break; the new holders sit between 10 and 30 percent. Seats pause between windows under D-128. Ready kits for all seven seats sit one version past the roster.

**Records.** Round 176 landed; round 177 runs about 12:45Z. D-137 (47) and the ORDERs since (46) go to the D-139 records PR at the 23:00Z daily. Archives wait - no main-checkout sync has run; the next check is about 13:04Z.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
